import { flatMap, Observable, of, switchMap, timer } from "rxjs";

import { Injectable } from "@angular/core";
import { PreloadingStrategy, Route } from "@angular/router";
import { LAZY_LOAD_MODULE_DELAY } from "@shared/constants/utility";

@Injectable({
	providedIn: "root"
})
export class CustomModulePreloadingStrategy implements PreloadingStrategy {
	preload(route: Route, load: () => Observable<any>): Observable<any> {
		if (route.data && route.data["preload"]) {
			const delay: number = route.data["preloadDelay"] ?? LAZY_LOAD_MODULE_DELAY;

			return timer(delay).pipe(
				switchMap(_ => {
					return load();
				})
			);
		} else {
			return of(null);
		}
	}
}
