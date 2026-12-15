PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS profiles(id TEXT PRIMARY KEY, body TEXT NOT NULL, chat TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid TEXT REFERENCES profiles(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS codes(code TEXT PRIMARY KEY, kind TEXT, uid TEXT REFERENCES profiles(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS events(uid TEXT REFERENCES profiles(id) ON DELETE CASCADE, eid TEXT, PRIMARY KEY(uid,eid));
CREATE TABLE IF NOT EXISTS deliveries(uid TEXT REFERENCES profiles(id) ON DELETE CASCADE, day TEXT, PRIMARY KEY(uid,day));
PRAGMA user_version=1;

CREATE TABLE IF NOT EXISTS `accounts` (
	`tg` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`login` text NOT NULL,
	`salt` text NOT NULL,
	`verifier` text NOT NULL,
	`proof` text NOT NULL,
	`signed_at` integer NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS `accounts_uid_unique` ON `accounts` (`uid`);
CREATE UNIQUE INDEX IF NOT EXISTS `accounts_login_unique` ON `accounts` (`login`);
CREATE TABLE IF NOT EXISTS `login_limits` (
	`bucket` text PRIMARY KEY NOT NULL,
	`until` integer NOT NULL,
	`attempts` integer NOT NULL
);

CREATE TABLE IF NOT EXISTS `used_launches` (
	`proof` text PRIMARY KEY NOT NULL,
	`until` integer NOT NULL
);
