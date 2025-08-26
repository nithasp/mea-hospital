import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { Subject, takeUntil } from "rxjs";
import { UnitTableFormComponent } from "../../shared/unit-table-form/unit-table-form.component";

@Component({
	selector: "app-order-unit",
	templateUrl: "./order-unit.component.html",
	styleUrls: ["./order-unit.component.scss"]
})
export class OrderUnitComponent extends BaseComponent implements OnInit {
	@ViewChild("orderUnit", { static: false }) orderUnitComponent: UnitTableFormComponent;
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
			this.orderUnitComponent?.stateService.setValidationTriggered(value);
		});

		this.stateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.orderUnitComponent?.stateService.setSaveTriggered(value);
		});

		this.stateService._isRouteChangeable$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			this.orderUnitComponent?.stateService.setRouteChangeable(value);
		});
	}

	public hasChanges() {
		return this.orderUnitComponent?.hasChanges();
	}

	public catalogMasterStateService = {
		setRouteChangeable: (value: boolean) => {
			this.orderUnitComponent?.stateService.setRouteChangeable(value);
		},
		setSaveTriggered: (value: boolean) => {
			this.orderUnitComponent?.stateService.setSaveTriggered(value);
		},
		resetState: () => {
			this.orderUnitComponent?.stateService.resetState();
		}
	};

	get isSaved(): boolean {
		return this.orderUnitComponent?.isSaved;
	}

	override ngOnDestroy() {
		this.stateService.resetState();
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
