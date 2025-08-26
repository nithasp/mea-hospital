import { Subject, takeUntil } from "rxjs";

import { Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";

import { UnitTableFormComponent } from "../../shared/unit-table-form/unit-table-form.component";

@Component({
	selector: "app-nutrition-meal-units",
	templateUrl: "./nutrition-meal-units.component.html",
	styleUrls: ["./nutrition-meal-units.component.scss"]
})
export class NutritionMealUnitsComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("dispensingUnit", { static: false }) dispensingUnitComponent: UnitTableFormComponent;
	@ViewChild("ingredientUnit", { static: false }) ingredientUnitComponent: UnitTableFormComponent;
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
			this.ingredientUnitComponent?.stateService.setValidationTriggered(value);
		});

		this.stateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.dispensingUnitComponent?.stateService.setSaveTriggered(value);
			this.ingredientUnitComponent?.stateService.setSaveTriggered(value);
		});

		this.stateService._isRouteChangeable$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.dispensingUnitComponent?.stateService.setRouteChangeable(value);
			this.ingredientUnitComponent?.stateService.setRouteChangeable(value);
		});
	}

	public hasChanges() {
		return this.dispensingUnitComponent?.hasChanges() && this.ingredientUnitComponent?.hasChanges();
	}

	public catalogMasterStateService = {
		setRouteChangeable: (value: boolean) => {
			this.dispensingUnitComponent?.stateService.setRouteChangeable(value);
			this.ingredientUnitComponent?.stateService.setRouteChangeable(value);
		},
		setSaveTriggered: (value: boolean) => {
			this.dispensingUnitComponent?.stateService.setSaveTriggered(value);
			this.ingredientUnitComponent?.stateService.setSaveTriggered(value);
		},
		resetState: () => {
			this.dispensingUnitComponent?.stateService.resetState();
			this.ingredientUnitComponent?.stateService.resetState();
		}
	};

	get isSaved(): boolean {
		return this.dispensingUnitComponent?.isSaved && this.ingredientUnitComponent?.isSaved;
	}

	override ngOnDestroy() {
		this.stateService.resetState();
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
