import XCTest
final class Smoke: XCTestCase {
    func testLesson() {
        let app = XCUIApplication()
        app.launch()
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        let confirmation = springboard.alerts.buttons["Открыть"]
        if confirmation.waitForExistence(timeout: 2) { confirmation.tap() }
        let lesson = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Разность квадратов")).firstMatch
        if lesson.waitForExistence(timeout: 10) { lesson.tap() }
        let field = app.webViews.textFields.firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 10))
        let help = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Не знаю")).firstMatch
        XCTAssertTrue(help.waitForExistence(timeout: 4))
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.lifetime = .keepAlways
        add(shot)
    }
}
