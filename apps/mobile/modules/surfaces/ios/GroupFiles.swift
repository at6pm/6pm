
import Foundation

/// Shared App Group for SpendMate and its extensions.
enum GroupFiles {
  static let appBundleId: String = {
    let id = Bundle.main.bundleIdentifier ?? ""
    guard Bundle.main.bundleURL.pathExtension == "appex" else { return id }
    return id.split(separator: ".").dropLast().joined(separator: ".")
  }()

  static var groupId: String { "group.\(appBundleId)" }

  static var host: String {
    if appBundleId == "com.nbhoang.spendmate" {
      return "dev.at6pm.app"
    }

    return appBundleId.hasSuffix(".dev")
      ? "dev.at6pm.app"
      : "at6pm.app"
  }

  enum Failure: Error {
    case noContainer
  }

  static func folder(_ name: String) throws -> URL {
    guard
      let container = FileManager.default.containerURL(
        forSecurityApplicationGroupIdentifier: groupId)
    else { throw Failure.noContainer }

    var url = container.appendingPathComponent(name, isDirectory: true)

    if !FileManager.default.fileExists(atPath: url.path) {
      try FileManager.default.createDirectory(
        at: url,
        withIntermediateDirectories: true,
        attributes: [
          .protectionKey:
            FileProtectionType.completeUntilFirstUserAuthentication
        ]
      )

      var values = URLResourceValues()
      values.isExcludedFromBackup = true
      try url.setResourceValues(values)
    }

    return url
  }

  static func write(_ data: Data, to url: URL) throws {
    try data.write(
      to: url,
      options: [
        .atomic,
        .completeFileProtectionUntilFirstUserAuthentication
      ]
    )

    var url = url
    var values = URLResourceValues()
    values.isExcludedFromBackup = true
    try url.setResourceValues(values)
  }

  static func writeInbox(id: String, json: Data) throws {
    try write(
      json,
      to: folder("inbox").appendingPathComponent("\(id).json")
    )

    CFNotificationCenterPostNotification(
      CFNotificationCenterGetDarwinNotifyCenter(),
      CFNotificationName(inboxSignal as CFString),
      nil,
      nil,
      true
    )
  }

  static var inboxSignal: String {
    "\(groupId).inbox"
  }

  static func writeInboxPhoto(id: String, jpeg: Data) throws {
    try write(
      jpeg,
      to: folder("inbox").appendingPathComponent("\(id).jpg")
    )
  }

  static let statusNames: Set<String> = [
    "last-alert",
    "first-catch-told"
  ]

  static func writeStatus(_ name: String, json: Data) throws {
    guard statusNames.contains(name) else { return }

    try write(
      json,
      to: folder("status").appendingPathComponent("\(name).json")
    )
  }

  static func readStatus(_ name: String) -> Data? {
    guard statusNames.contains(name),
      let url = try? folder("status")
        .appendingPathComponent("\(name).json")
    else { return nil }

    return try? Data(contentsOf: url)
  }

  static func readSurface(_ name: String) -> Data? {
    guard let url = try? folder("surfaces")
      .appendingPathComponent("\(name).json")
    else { return nil }

    return try? Data(contentsOf: url)
  }
}
