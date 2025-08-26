export function setLocalStorageItem(key: string, value: string): void {
	window.localStorage.setItem(key, value);
}

export function getLocalStorageItem(key: string): string | null {
	return window.localStorage.getItem(key);
}

export function removeLocalStorageItem(key: string) {
	window.localStorage.removeItem(key);
}

export function removeLocalStorageItems(keys: string[]) {
	keys.forEach(key => {
		removeLocalStorageItem(key);
	});
}

export function clearLocalStorage() {
	window.localStorage.clear();
}

export function setSessionStorageItem(key: string, value: string): void {
	window.sessionStorage.setItem(key, value);
}

export function getSessionStorageItem(key: string): string | null {
	return window.sessionStorage.getItem(key);
}

export function removeSessionStorageItem(key: string) {
	window.sessionStorage.removeItem(key);
}

export function clearSessionStorage() {
	window.sessionStorage.clear();
}
