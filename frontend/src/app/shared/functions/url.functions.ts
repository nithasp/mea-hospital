export function refineExternalRouteURL(url: string): string {
	if (!url) {
		return "";
	}
	const httpPrefix = "http://";
	const httpsPrefix = "https://";
	if (!(url.startsWith(httpPrefix) || url.startsWith(httpsPrefix))) {
		url = httpPrefix + url;
	}
	return url;
}

export function removeProtocolFromURL(url: string): string {
	if (!url) {
		return "";
	}
	const httpPrefix = "http://";
	const httpsPrefix = "https://";
	if (url.startsWith(httpPrefix)) {
		return url.substr(httpPrefix.length);
	}
	if (url.startsWith(httpsPrefix)) {
		return url.substr(httpsPrefix.length);
	}
	return url;
}
