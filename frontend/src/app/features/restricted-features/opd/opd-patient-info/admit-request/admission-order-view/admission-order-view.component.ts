import { Component, OnInit, ViewChild } from "@angular/core";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import {
	WorkListCustomViewModel,
	WorkListOrderLabViewModel,
	WorkListOrderMedicationViewModel,
	WorkListOrderNutritionMealViewModel,
	WorkListOrderProcedureServiceViewModel,
	WorkListOrderRadiologyViewModel,
	WorkListOrderSupplyViewModel
} from "@shared/models/view/order-list.view";
import { BaseComponent } from "@shared/components/base/base.component";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { finalize } from "rxjs";
import { compact, flatten } from "lodash";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-admission-order-view",
	templateUrl: "./admission-order-view.component.html",
	styleUrls: ["./admission-order-view.component.scss"]
})
export class AdmissionOrderViewComponent extends BaseComponent implements OnInit {
	@ViewChild("admissionOrderViewDrawer") admissionOrderViewDrawer: DrawerComponent;
	public isPlacedOrdersLoading: boolean = false;
	public isLoading: boolean;
	public patientAdmissionOrder: any[] = [];
	public workListRadiologyOrder: WorkListOrderRadiologyViewModel[] = [];
	public workListServiceOrder: WorkListOrderProcedureServiceViewModel[] = [];
	public workNutritionMealOrder: WorkListOrderNutritionMealViewModel[] = [];
	public workCustomOrder: WorkListCustomViewModel[] = [];
	public workListMedicationOrder: WorkListOrderMedicationViewModel[] = [];
	public workListSupplyOrder: WorkListOrderSupplyViewModel[] = [];
	public workListLabOrder: WorkListOrderLabViewModel[] = [];
	public orderTypeEnum = OrderTypeEnum;
	public statusEnum = StatusEnum;
	public catalogChips: IChipSet[] | any = [];
	updatedAt: any[];
	updatedByName: any[];

	constructor(
		private _opdWrapperService: OpdWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.getOrderList();
	}

	public toggleDrawer() {
		this.admissionOrderViewDrawer.toggle();
	}

	getOrderList() {
		this.isLoading = true;
		this._opdWrapperService
			.getAdmitRequests(this.opdRequestStateService.currentOPDVisit?.visitIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.patientAdmissionOrder = res;
					this.updatedAt = this.flattenArray(this.patientAdmissionOrder.map(item => item.pre_order.updated_at));
					this.updatedByName = this.flattenArray(
						this.patientAdmissionOrder.map(item => item.pre_order.updated_by_name)
					);

					const radiologyOrder = this.flattenArray(
						this.patientAdmissionOrder.map(item => item.pre_order.radiology_item)
					);
					this.workListRadiologyOrder = radiologyOrder.map(item =>
						WorkListOrderRadiologyViewModel.mapFromHttpModel(item)
					);

					const labOrder = this.flattenArray(this.patientAdmissionOrder.map(item => item.pre_order.lab_item));
					this.workListLabOrder = labOrder.map(item => WorkListOrderLabViewModel.mapFromHttpModel(item));

					const medicationOrder = this.flattenArray(this.patientAdmissionOrder.map(item => item.pre_order.medication));
					this.workListMedicationOrder = medicationOrder.map(item =>
						WorkListOrderMedicationViewModel.mapFromHttpModel(item)
					);

					const supplyOrder = this.flattenArray(this.patientAdmissionOrder.map(item => item.pre_order.supply));
					this.workListSupplyOrder = supplyOrder.map(item => WorkListOrderSupplyViewModel.mapFromHttpModel(item));

					const serviceOrder = this.flattenArray(this.patientAdmissionOrder.map(item => item.pre_order.service));
					this.workListServiceOrder = serviceOrder.map(item =>
						WorkListOrderProcedureServiceViewModel.mapFromHttpModel(item)
					);

					const nutritionMealOrders = this.flattenArray(
						this.patientAdmissionOrder.map(item => item.pre_order.nutrition)
					);
					this.workNutritionMealOrder = nutritionMealOrders.map(item =>
						WorkListOrderNutritionMealViewModel.mapFromHttpModel(item)
					);

					const customOrder = this.flattenArray(this.patientAdmissionOrder.map(item => item.pre_order.customs));
					this.workCustomOrder = customOrder.map(item => WorkListCustomViewModel.mapFromHttpModel(item));
				}
			});
	}

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}
	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.ORDER_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const updatedStatus = res.map(item => {
						if (item.value === this.orderTypeEnum.CONTINUE) {
							return { ...item, status: this.statusEnum.purple };
						} else if (item.value === this.orderTypeEnum.HOME_MED) {
							return { ...item, status: this.statusEnum.danger };
						} else if (item.value === this.orderTypeEnum.ONE_DAY) {
							return { ...item, status: this.statusEnum.cyan };
						} else if (item.value === this.orderTypeEnum.STATS) {
							return { ...item, status: this.statusEnum.error };
						} else {
							return item;
						}
					});
					this.catalogChips = updatedStatus;
				}
			});
	}
}
