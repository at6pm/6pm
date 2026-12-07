
import AppIntents
import Foundation

#if canImport(Surfaces)
  import UIKit
#endif

/// Opens a screen using SpendMate's URL scheme.
enum AppScreen {
  @MainActor
  static func open(_ path: String) async {
    #if canImport(Surfaces)
      let scheme = "spendmate"
      guard let url = URL(string: "\(scheme)://\(path)") else { return }
      await UIApplication.shared.open(url)
    #endif
  }
}

/// Opens the QR scanner.
struct OpenScanIntent: AppIntent {
  static let title = LocalizedStringResource("scan.title", table: "Intents")
  static let description = IntentDescription(
    LocalizedStringResource("scan.description", table: "Intents"))
  static var openAppWhenRun: Bool { true }

  @available(iOS 26.0, *)
  static var supportedModes: IntentModes { .foreground(.immediate) }

  @MainActor
  func perform() async throws -> some IntentResult {
    await AppScreen.open("scan")
    return .result()
  }
}

/// Opens the quick transaction entry screen.
struct OpenQuickAddIntent: AppIntent {
  static let title = LocalizedStringResource("quickAdd.title", table: "Intents")
  static let description = IntentDescription(
    LocalizedStringResource("quickAdd.description", table: "Intents"))
  static var openAppWhenRun: Bool { true }

  @available(iOS 26.0, *)
  static var supportedModes: IntentModes { .foreground(.immediate) }

  @MainActor
  func perform() async throws -> some IntentResult {
    await AppScreen.open("quick-add")
    return .result()
  }
}
