import { AfterViewInit, ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";

@Component({
	selector: "app-patient-list",
	templateUrl: "./patient-list.component.html",
	styleUrls: ["./patient-list.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	constructor(private _translocoService: TranslocoService, private _breadcrumpV2: BreadcrumbV2Helper) {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("patient_list", {}, "oneStopService"),
			items: [
				{
					label: this._translocoService.selectTranslate("one_stop_service", {}, "oneStopService"),
					url: `/${MAIN_MENU_ROUTES.oneStopService}`
				},
				{
					label: this._translocoService.selectTranslate("patient_list", {}, "oneStopService"),
					url: `/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}`
				}
			]
		});
	}
}
