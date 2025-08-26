import { ChangeDetectorRef, Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";

import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { BreadcrumbV2Helper } from "./breadcrumb-v2.helper";
import { SharedModule } from "src/app/features/restricted-features/patient-relations/core/shared/shared.module";

import { Observable, Subject, of, takeUntil } from "rxjs";

@Component({
	standalone: true,
	selector: "breadcrumb-v2",
	templateUrl: "./breadcrumb-v2.component.html",
	styleUrls: ["./breadcrumb-v2.component.scss"],
	imports: [CommonModule, RouterLink, SharedModule, BreadcrumbComponent]
})
export class BreadcrumbV2Component {
	private unSub$: Subject<void> = new Subject<void>();

	public breadcrumbData: {
		headerTitle: Observable<string>;
		items: Array<{ label: Observable<string>; url: string; queryParams?: object }>;
	} = { headerTitle: of(""), items: [] };

	constructor(private breadcrumbV2: BreadcrumbV2Helper, private cdRef: ChangeDetectorRef) {}

	ngOnInit(): void {
		this.breadcrumbV2.breadcrumpData$
			.pipe(takeUntil(this.unSub$))
			.subscribe(
				(res: {
					headerTitle: Observable<string>;
					items: Array<{ label: Observable<string>; url: string; queryParams?: object }>;
				}) => {
					this.breadcrumbData = res;
					this.cdRef.markForCheck();
				}
			);
	}

	ngOnDestroy(): void {
		this.unSub$.next();
		this.unSub$.complete();
	}
}
