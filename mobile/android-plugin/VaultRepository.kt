package com.keyvault.personal.vault

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

class VaultRepository(private val context: Context) {
    private val vaultFile = File(context.filesDir, "vault.dat")
    private var masterKey: ByteArray? = null
    private var cachedData: JSONObject? = null

    fun exists(): Boolean = vaultFile.exists()

    fun isLocked(): Boolean = masterKey == null

    fun init(password: String) {
        val salt = VaultCrypto.generateSalt()
        masterKey = VaultCrypto.deriveKey(password, salt)
        cachedData = JSONObject().put("version", 1).put("entries", JSONArray()).put("trash", JSONArray())
        saveToFile(salt)
    }

    fun unlock(password: String): Boolean {
        if (!exists()) return false

        return try {
            val parts = VaultCrypto.parseVaultFile(vaultFile.readBytes())
            val key = VaultCrypto.deriveKey(password, parts.salt)
            val decrypted = VaultCrypto.decrypt(parts.ciphertext, parts.iv, parts.authTag, key)
            masterKey = key
            cachedData = migrateEntries(JSONObject(decrypted))
            true
        } catch (_: Exception) {
            lock()
            false
        }
    }

    fun lock() {
        VaultCrypto.zeroize(masterKey)
        masterKey = null
        cachedData = null
    }

    fun erase() {
        lock()
        if (vaultFile.exists() && !vaultFile.delete()) {
            throw IllegalStateException("Failed to delete vault")
        }
        val tmp = File(vaultFile.parentFile, "${vaultFile.name}.tmp")
        if (tmp.exists()) tmp.delete()
    }

    fun getData(): JSONObject? {
        if (isLocked()) return null
        val data = cachedData ?: return null
        val copy = JSONObject(data.toString())
        val trash = copy.optJSONArray("trash") ?: JSONArray()
        val publicTrash = JSONArray()
        for (i in 0 until trash.length()) {
            val entry = trash.getJSONObject(i)
            val usernames = JSONArray()
            val accounts = entry.optJSONArray("accounts")
            if (accounts != null) {
                for (j in 0 until accounts.length()) {
                    usernames.put(accounts.getJSONObject(j).optString("username", ""))
                }
            }
            publicTrash.put(
                JSONObject()
                    .put("id", entry.optString("id", ""))
                    .put("site", entry.optString("site", ""))
                    .put("url", entry.optString("url", ""))
                    .put("usernames", usernames)
                    .put("deletedAt", entry.optLong("deletedAt", entry.optLong("updatedAt", 0)))
            )
        }
        copy.put("trash", publicTrash)
        if (!copy.has("entries")) copy.put("entries", JSONArray())
        return copy
    }

    fun saveEntry(entry: JSONObject): OpResult {
        if (isLocked()) return OpResult(false, "Locked")

        val data = cachedData ?: return OpResult(false, "No data")
        val entries = data.getJSONArray("entries")
        entry.put("tags", normalizeTags(entry.optJSONArray("tags")))
        val entryId = entry.getString("id")
        var found = false

        for (i in 0 until entries.length()) {
            if (entries.getJSONObject(i).getString("id") == entryId) {
                entries.put(i, entry)
                found = true
                break
            }
        }

        if (!found) {
            entries.put(entry)
        }
        data.put("trash", removeById(data.optJSONArray("trash"), entryId))

        saveToFile()
        return OpResult(true)
    }

    fun deleteEntry(id: String): OpResult {
        if (isLocked()) return OpResult(false, "Locked")

        val data = cachedData ?: return OpResult(false, "No data")
        val entries = data.optJSONArray("entries") ?: JSONArray()
        var removed: JSONObject? = null
        val next = JSONArray()

        for (i in 0 until entries.length()) {
            val entry = entries.getJSONObject(i)
            if (entry.optString("id") == id && removed == null) {
                removed = entry
            } else {
                next.put(entry)
            }
        }

        if (removed == null) return OpResult(false, "Not found")

        removed.put("deletedAt", System.currentTimeMillis())
        val trash = removeById(data.optJSONArray("trash"), id)
        val nextTrash = JSONArray()
        nextTrash.put(removed)
        for (i in 0 until trash.length()) {
            nextTrash.put(trash.getJSONObject(i))
        }
        data.put("entries", next)
        data.put("trash", nextTrash)
        saveToFile()
        return OpResult(true)
    }

    fun restoreEntry(id: String): OpResult {
        if (isLocked()) return OpResult(false, "Locked")

        val data = cachedData ?: return OpResult(false, "No data")
        val trash = data.optJSONArray("trash") ?: JSONArray()
        var restored: JSONObject? = null
        val nextTrash = JSONArray()

        for (i in 0 until trash.length()) {
            val entry = trash.getJSONObject(i)
            if (entry.optString("id") == id && restored == null) {
                restored = entry
            } else {
                nextTrash.put(entry)
            }
        }

        if (restored == null) return OpResult(false, "Not found")

        restored.remove("deletedAt")
        restored.put("updatedAt", System.currentTimeMillis())
        val entries = data.optJSONArray("entries") ?: JSONArray()
        var replaced = false
        for (i in 0 until entries.length()) {
            if (entries.getJSONObject(i).optString("id") == id) {
                entries.put(i, restored)
                replaced = true
                break
            }
        }
        if (!replaced) entries.put(restored)
        data.put("entries", entries)
        data.put("trash", nextTrash)
        saveToFile()
        return OpResult(true)
    }

    fun purgeEntry(id: String): OpResult {
        if (isLocked()) return OpResult(false, "Locked")

        val data = cachedData ?: return OpResult(false, "No data")
        val trash = data.optJSONArray("trash") ?: JSONArray()
        val next = removeById(trash, id)
        if (next.length() == trash.length()) return OpResult(false, "Not found")
        data.put("trash", next)
        saveToFile()
        return OpResult(true)
    }

    fun importMerge(buffer: ByteArray, password: String): ImportResult {
        if (isLocked()) return ImportResult(false, error = "Locked")

        var backupKey: ByteArray? = null
        return try {
            if (buffer.size < VaultCrypto.HEADER_LENGTH) {
                throw IllegalArgumentException("Invalid backup file")
            }

            val parts = VaultCrypto.parseVaultFile(buffer)
            backupKey = VaultCrypto.deriveKey(password, parts.salt)
            val decrypted = VaultCrypto.decrypt(parts.ciphertext, parts.iv, parts.authTag, backupKey)
            val imported = migrateEntries(JSONObject(decrypted))
            val current = cachedData ?: throw IllegalStateException("No current data to merge into")

            val importedEntries = imported.getJSONArray("entries")
            val currentEntries = current.getJSONArray("entries")
            var addedCount = 0

            for (i in 0 until importedEntries.length()) {
                val impEntry = importedEntries.getJSONObject(i)
                val impSite = impEntry.optString("site", "").lowercase()
                val impUrl = impEntry.optString("url", "").lowercase()
                var duplicate = false

                for (j in 0 until currentEntries.length()) {
                    val existing = currentEntries.getJSONObject(j)
                    val existingSite = existing.optString("site", "").lowercase()
                    val existingUrl = existing.optString("url", "").lowercase()
                    if (existingSite == impSite && existingUrl == impUrl) {
                        duplicate = true
                        break
                    }
                }

                if (!duplicate) {
                    currentEntries.put(impEntry)
                    addedCount++
                }
            }

            if (addedCount > 0) {
                saveToFile()
            }

            ImportResult(true, addedCount)
        } catch (e: Exception) {
            val message = e.message ?: "Import failed"
            if (
                e is javax.crypto.AEADBadTagException ||
                e is javax.crypto.BadPaddingException ||
                message.contains("BAD_DECRYPT", ignoreCase = true) ||
                message.contains("Unsupported state", ignoreCase = true) ||
                message.contains("authenticate", ignoreCase = true) ||
                message.contains("Tag mismatch", ignoreCase = true)
            ) {
                ImportResult(
                    false,
                    error = "Failed to decrypt backup. It might have a different master password."
                )
            } else {
                ImportResult(false, error = message)
            }
        } finally {
            VaultCrypto.zeroize(backupKey)
        }
    }

    fun getVaultFile(): File = vaultFile

    private fun saveToFile(saltOverride: ByteArray? = null) {
        val data = cachedData ?: throw IllegalStateException("Cannot save empty vault")
        val key = masterKey ?: throw IllegalStateException("Vault is locked")

        val salt = saltOverride ?: VaultCrypto.parseVaultFile(vaultFile.readBytes()).salt
        val (iv, ciphertext, authTag) = VaultCrypto.encrypt(data.toString(), key)
        val bytes = VaultCrypto.serializeVaultFile(salt, iv, authTag, ciphertext)

        val tmp = File(vaultFile.parentFile, "${vaultFile.name}.tmp")
        tmp.writeBytes(bytes)
        if (vaultFile.exists() && !vaultFile.delete()) {
            throw IllegalStateException("Failed to replace vault file")
        }
        if (!tmp.renameTo(vaultFile)) {
            tmp.copyTo(vaultFile, overwrite = true)
            tmp.delete()
        }
    }

    private fun migrateEntries(parsed: JSONObject): JSONObject {
        val entries = parsed.optJSONArray("entries") ?: JSONArray()
        normalizeEntryList(entries)
        val trash = parsed.optJSONArray("trash") ?: JSONArray()
        normalizeEntryList(trash)
        parsed.put("entries", entries)
        parsed.put("trash", trash)
        if (!parsed.has("version")) parsed.put("version", 1)
        return parsed
    }

    private fun normalizeEntryList(entries: JSONArray) {
        for (i in 0 until entries.length()) {
            val entry = entries.getJSONObject(i)
            if (!entry.has("accounts")) {
                val accounts = JSONArray()
                val account = JSONObject()
                    .put("id", "${entry.optString("id", "entry")}-default")
                    .put("username", entry.optString("username", ""))
                    .put("password", entry.optString("password", ""))
                    .put("bindings", JSONArray())
                    .put("notes", entry.optString("notes", ""))
                accounts.put(account)
                entry.put("accounts", accounts)
            }
            entry.put("tags", normalizeTags(entry.optJSONArray("tags")))
        }
    }

    private fun removeById(source: JSONArray?, id: String): JSONArray {
        val next = JSONArray()
        if (source == null) return next
        for (i in 0 until source.length()) {
            val entry = source.getJSONObject(i)
            if (entry.optString("id") != id) next.put(entry)
        }
        return next
    }

    private fun normalizeTags(tags: JSONArray?): JSONArray {
        val normalized = JSONArray()
        val seen = HashSet<String>()
        if (tags == null) return normalized

        for (i in 0 until tags.length()) {
            if (normalized.length() >= 3) break
            val tag = tags.optString(i, "").trim()
            if (tag.isEmpty()) continue
            val key = tag.lowercase()
            if (!seen.add(key)) continue
            normalized.put(tag)
        }

        return normalized
    }

    data class OpResult(val success: Boolean, val error: String? = null)

    data class ImportResult(val success: Boolean, val addedCount: Int = 0, val error: String? = null)
}
