import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { UnitTableFormComponent } from "../../shared/unit-table-form/unit-table-form.component";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { Subject, takeUntil } from "rxjs";

@Component({
	selector: "app-order-result-unit",
	templateUrl: "./order-result-unit.component.html",
	styleUrls: ["./order-result-unit.component.scss"]
})
export class OrderResultUnitComponent extends BaseComponent implements OnInit {
	@ViewChild("orderUnit", { static: false }) orderUnitComponent: UnitTableFormComponent;
	@ViewChild("resultUnit", { static: false }) resultUnitComponent: UnitTableFormComponent;
	public module: string;

	private unSub$: Subject<void> = new Subject<void>();

	constructor(private route: ActivatedRoute, private stateService: CatalogMasterStateService) {
		super();
		this.catalogMasterStateService.resetState();
		this.stateService.resetState();
	}

	ngOnInit(): void {
		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"];
		});

		this.stateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.orderUnitComponent?.stateService.setValidationTriggered(value);
			this.resultUnitComponent?.stateService.setValidationTriggered(value);
		});

		this.stateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.orderUnitComponent?.stateService.setSaveTriggered(value);
			this.resultUnitComponent?.stateService.setSaveTriggered(value);
		});

		this.stateService._isRouteChangeable$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.orderUnitComponent?.stateService.setRouteChangeable(value);
			this.resultUnitComponent?.stateService.setRouteChangeable(value);
		});
	}

	public hasChanges() {
		return this.orderUnitComponent?.hasChanges() && this.resultUnitComponent?.hasChanges();
	}

	public catalogMasterStateService = {
		setRouteChangeable: (value: boolean) => {
			this.orderUnitComponent?.stateService.setRouteChangeable(value);
			this.resultUnitComponent?.stateService.setRouteChangeable(value);
		},
		setSaveTriggered: (value: boolean) => {
			this.orderUnitComponent?.stateService.setSaveTriggered(value);
			this.resultUnitComponent?.stateService.setSaveTriggered(value);
		},
		setValidationTriggered: (value: boolean) => {
			this.orderUnitComponent?.stateService.setValidationTriggered(value);
			this.resultUnitComponent?.stateService.setValidationTriggered(value);
		},
		resetState: () => {
			this.orderUnitComponent?.stateService.resetState();
			this.resultUnitComponent?.stateService.resetState();
		}
	};

	get isSaved(): boolean {
		return (
			this.orderUnitComponent?.stateService.isSaveTriggered && this.resultUnitComponent?.stateService.isSaveTriggered
		);
	}

	override ngOnDestroy() {
		this.stateService.resetState();
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
