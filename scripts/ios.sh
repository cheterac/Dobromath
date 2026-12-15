set -eu
node scripts/icons.js
npx cap copy ios
DERIVED="${TMPDIR:-/private/tmp}/DobromathDerived"
xcodebuild -workspace mobile/ios/App/App.xcworkspace -scheme App -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath "$DERIVED" build
mkdir -p build/ios-simulator
ditto --norsrc --noextattr "$DERIVED/Build/Products/Debug-iphonesimulator/App.app" build/ios-simulator/App.app
ditto -c -k --keepParent --norsrc --noextattr "$DERIVED/Build/Products/Debug-iphonesimulator/App.app" build/ios-simulator/Dobromath-simulator.zip
