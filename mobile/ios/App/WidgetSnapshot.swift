import Foundation
import Security

enum WidgetSnapshot {
    #if targetEnvironment(simulator)
    private static let group = UserDefaults(suiteName: "group.ru.dobromath.study")

    static func read() -> Data? {
        group?.string(forKey: "snapshot")?.data(using: .utf8)
    }

    static func write(_ value: String) -> Bool {
        group?.set(value.isEmpty ? nil : value, forKey: "snapshot")
        return group != nil
    }
    #else
    // The app and Today share only this summary. Personal profiles support
    // a Keychain access group even when no App Group is provisioned.
    private static var query: [String: Any] {
        [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrAccessGroup as String: Bundle.main.object(forInfoDictionaryKey: "WidgetAccessGroup") as? String ?? "",
            kSecAttrService as String: "ru.dobromath.study.widget",
            kSecAttrAccount as String: "snapshot"
        ]
    }

    static func read() -> Data? {
        var request = query
        request[kSecReturnData as String] = true
        var item: CFTypeRef?
        guard SecItemCopyMatching(request as CFDictionary, &item) == errSecSuccess else { return nil }
        return item as? Data
    }

    static func write(_ value: String) -> Bool {
        let key = query
        if value.isEmpty {
            let status = SecItemDelete(key as CFDictionary)
            return status == errSecSuccess || status == errSecItemNotFound
        }
        let fields: [String: Any] = [
            kSecValueData as String: Data(value.utf8),
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        ]
        let status = SecItemUpdate(key as CFDictionary, fields as CFDictionary)
        guard status == errSecItemNotFound else { return status == errSecSuccess }
        return SecItemAdd(key.merging(fields) { _, field in field } as CFDictionary, nil) == errSecSuccess
    }
    #endif
}
