import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";

import { UnitTableFormComponent } from "../../shared/unit-table-form/unit-table-form.component";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { Subject, takeUntil } from "rxjs";

@Component({
	selector: "app-supply-unit",
	templateUrl: "./supply-unit.component.html",
	styleUrls: ["./supply-unit.component.scss"]
})
export class SupplyUnitComponent extends BaseComponent implements OnInit {
	@ViewChild("dispensingUnit", { static: false }) dispensingUnitComponent: UnitTableFormComponent;
	public module: string;

	private unSub$: Subject<void> = new Subject<void>();

	constructor(private route: ActivatedRoute, private stateService: CatalogMasterStateService) {
		super();
	}

	ngOnInit(): void {
		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"];
		});

		this.stateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.dispensingUnitComponent?.stateService.setValidationTriggered(value);
		});

		this.stateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.dispensingUnitComponent?.stateService.setSaveTriggered(value);
		});

		this.stateService._isRouteChangeable$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.dispensingUnitComponent?.stateService.setRouteChangeable(value);
		});
	}

	public hasChanges() {
		return this.dispensingUnitComponent?.hasChanges();
	}

	public catalogMasterStateService = {
		setRouteChangeable: (value: boolean) => {
			this.dispensingUnitComponent?.stateService.setRouteChangeable(value);
		},
		setSaveTriggered: (value: boolean) => {
			this.dispensingUnitComponent?.stateService.setSaveTriggered(value);
		},
		resetState: () => {
			this.dispensingUnitComponent?.stateService.resetState();
		}
	};

	get isSaved(): boolean {
		return this.dispensingUnitComponent?.isSaved;
	}

	override ngOnDestroy() {
		this.stateService.resetState();
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
