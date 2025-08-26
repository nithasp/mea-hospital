import { Injectable } from "@angular/core";
import { Observable, Subject } from "rxjs";

@Injectable({
	providedIn: "root"
})
export class BreadcrumbV2Helper {
	public breadcrumpData$: Subject<{
		headerTitle: Observable<string>;
		items: Array<{ label: Observable<string>; url: string; queryParams?: object }>;
	}> = new Subject();

	setBreadcrumbV2(data: {
		headerTitle: Observable<string>;
		items: Array<{ label: Observable<string>; url: string; queryParams?: object }>;
	}) {
		this.breadcrumpData$.next(data);
	}
}
