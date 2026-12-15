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

extension Smoke {
    func testRemoteLesson() {
        let app = XCUIApplication()
        let web = app.webViews.firstMatch
        func button(_ label: String) -> XCUIElement {
            web.buttons.matching(NSPredicate(format: "label CONTAINS %@", label)).firstMatch
        }
        func shot(_ label: String) {
            let item = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            item.name = label
            item.lifetime = .keepAlways
            add(item)
        }
        continueAfterFailure = false
        app.launch()
        XCTAssertTrue(button("Разность квадратов").waitForExistence(timeout: 20))
        let projector = button("Режим проектора")
        let exit = button("Выключить режим проектора")
        if !exit.exists {
            XCTAssertTrue(projector.waitForExistence(timeout: 5))
            projector.tap()
        }
        XCTAssertTrue(exit.waitForExistence(timeout: 5))
        exit.tap()
        XCTAssertTrue(projector.waitForExistence(timeout: 5))
        shot("Маршрут")
        let done = button("Разность квадратов, урок 2 из 5, пройдено")
        if !done.exists {
            button("Разность квадратов").tap()
            XCTAssertTrue(button("Проверить").waitForExistence(timeout: 12))
            shot("Предел")
            web.buttons["4"].firstMatch.tap()
            button("Проверить").tap()
            let success = web.staticTexts.matching(NSPredicate(format:"label CONTAINS %@", "Реши новый пример")).firstMatch
            XCTAssertTrue(success.waitForExistence(timeout: 12))
            web.buttons["−"].firstMatch.tap()
            web.buttons["6"].firstMatch.tap()
            button("Проверить").tap()
            XCTAssertTrue(button("К маршруту").waitForExistence(timeout: 12))
            shot("Решение принято")
        }
        app.terminate()
        app.launch()
        XCTAssertTrue(done.waitForExistence(timeout: 20))
        button("Профиль").tap()
        let login = web.links.matching(NSPredicate(format:"label CONTAINS %@", "Регистрация в Telegram")).firstMatch
        XCTAssertTrue(login.waitForExistence(timeout: 10))
        shot("Вход в профиль")
    }
}
