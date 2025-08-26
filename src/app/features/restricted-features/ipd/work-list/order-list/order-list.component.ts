import { CalendarView } from "angular-calendar";
import { finalize, Observable, of } from "rxjs";
import { compact, flatten } from "lodash";
import moment from "moment";

import { SelectionModel } from "@angular/cdk/collections";
import { Component, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { OPDPharmacyStatusEnum } from "@shared/enums/phamracy-opd.enum";
import { formatLocalDateTime, parseDate } from "@shared/functions/date.functions";
import { IWorkListPatientOrderFilters } from "@shared/models/interfaces/filters/IWorkListFilters";
import {
	IPatientWorkListOrder,
} from "@shared/models/interfaces/http/IOrderList";
import {
	AutoChargeListViewModel,
	WorkListCustomViewModel,
	WorkListOrderLabViewModel,
	WorkListOrderMedicationViewModel,
	WorkListOrderNutritionMealViewModel,
	WorkListOrderProcedureServiceViewModel,
	WorkListOrderRadiologyViewModel,
	WorkListOrderSupplyViewModel
} from "@shared/models/view/order-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";

@Component({
	selector: "app-order-list",
	templateUrl: "./order-list.component.html",
	styleUrls: ["./order-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class OrderListComponent extends BaseComponent implements OnInit {
	public isLoading: boolean;
	public CalendarView = CalendarView;
	public viewDate = new Date();
	public workListServiceOrder: WorkListOrderProcedureServiceViewModel[] = [];
	public workNutritionMealOrder: WorkListOrderNutritionMealViewModel[] = [];
	public workAutoChargeOrder: AutoChargeListViewModel[] = [];
	public workCustomOrder: WorkListCustomViewModel[] = [];
	public patientWorkListOrder: IPatientWorkListOrder[] = [];
	public workListRadiologyOrder: WorkListOrderRadiologyViewModel[] = [];
	public workListMedicationOrder: WorkListOrderMedicationViewModel[] = [];
	public workListSupplyOrder: WorkListOrderSupplyViewModel[] = [];
	public workListLabOrder: WorkListOrderLabViewModel[] = [];
	public statusEnum = StatusEnum;
	public orderTypeEnum = OrderTypeEnum;
	public rowRadiologySelectionFormatter: ITableRowSelectionFormatter = {};
	public rowLabSelectionFormatter: ITableRowSelectionFormatter = {};
	public rowMedicationSelectionFormatter: ITableRowSelectionFormatter = {};
	public rowSupplySelectionFormatter: ITableRowSelectionFormatter = {};
	public rowServicesSelectionFormatter: ITableRowSelectionFormatter = {};
	public rowNutritionSelectionFormatter: ITableRowSelectionFormatter = {};
	public rowCustomSelectionFormatter: ITableRowSelectionFormatter = {};
	public catalogChips: IChipSet[] | any = [];
	public currentVisit: VisitViewModel | null;
	public selectedServices: any[] = [];
  public selectedAll: boolean = false;
  public selectedRadiologyTest: number[] = [];
  public selectedLabTest: number [] = [];
  public selectedDoneStatus: number[] = [];
  public acknowledgePayloads:any = {};
	public radiologyRowResourceSelection: SelectionModel<WorkListOrderRadiologyViewModel> =
		new SelectionModel<WorkListOrderRadiologyViewModel>(
			true,
			[],
			false,
			(o1, o2) => o1.order_item_id === o2.order_item_id
		);
	public labRowResourcesSelection: SelectionModel<WorkListOrderLabViewModel> =
		new SelectionModel<WorkListOrderLabViewModel>(true, [], false, (o1, o2) => o1.order_item_id === o2.order_item_id);
	public medicationRowResourcesSelection: SelectionModel<WorkListOrderMedicationViewModel> =
		new SelectionModel<WorkListOrderMedicationViewModel>(
			true,
			[],
			false,
			(o1, o2) => o1.order_item_id === o2.order_item_id
		);
	public supplyRowResourcesSelection: SelectionModel<WorkListOrderSupplyViewModel> =
		new SelectionModel<WorkListOrderSupplyViewModel>(
			true,
			[],
			false,
			(o1, o2) => o1.order_item_id === o2.order_item_id
		);

	public serviceRowResourcesSelection: SelectionModel<any> = new SelectionModel<any>(
		true,
		[],
		false,
		(o1, o2) => o1.order_item_id === o2.order_item_id
	);

	public nutritionRowResourcesSelection: SelectionModel<any> = new SelectionModel<any>(
		true,
		[],
		false,
		(o1, o2) => o1.order_item_id === o2.order_item_id
	);

	public customRowResourcesSelection: SelectionModel<any> = new SelectionModel<any>(
		true,
		[],
		false,
		(o1, o2) => o1.order_item_id === o2.order_item_id
	);

	public selectedTestInLab: Set<number> = new Set<number>();
	public selectedDoneService: Set<number> = new Set<number>();
	public selectedTestInRadiology: Set<number> = new Set<number>();
	public pageConfig: IWorkListPatientOrderFilters = {
		date: {
			type: "exact"
		}
	};

	private accumulatedAcknowledgments: Map<number, any> = new Map();
	public canAcknowledge: boolean = false;
	public isViewOnly: boolean = false;
  public currentAdmission: IPDDoctorPatientListViewModel | null;
  get isSelectedAcknowledgments():boolean{
    const value = this.flattenArray([...Object.values(this.acknowledgePayloads)])
    return value.length > 0;
  }

	constructor(
		private patientOrderService: PatientOrderWrapperService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private IPDRequestStateService: IPDRequestStateService,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService
	) {
		super();
	}

	ngOnInit(): void {
    this.IPDRequestStateService._currentIPDAdmission$.pipe(this.pickUntil()).subscribe(res => {
      if (res) {
        this.currentAdmission = res;
      }
      if (res?.is_discharged) this.isViewOnly = true;
		});
		this.getEnumData();
		this.currentVisit = this.IPDRequestStateService.currentIPDVisit;
    
		this.getOrderList();
	}

	clearFilters(){
		delete this.pageConfig.order_type;
		this.getOrderList();
	}

	getOrderList() {
		this.isLoading = true;
		this.pageConfig.patient_uuid = this.currentVisit?.patientIdUlid ?? "";
		this.pageConfig.doctor_uuid = this.currentVisit?.doctor.idUlid ?? "";
		this.pageConfig.admission_number = this.currentAdmission?.id ?? undefined;
		if (this.pageConfig?.date) {
			this.pageConfig.date.date = formatLocalDateTime(this.viewDate, "DD-MM-YYYY");
		}
		this.patientOrderService
			.getPatientOrderWorkList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.patientWorkListOrder = res.content ?? [];

					const radiologyOrder = this.flattenArray(this.patientWorkListOrder.map(item => item.radiology));
					this.workListRadiologyOrder = radiologyOrder.map(item =>
						WorkListOrderRadiologyViewModel.mapFromHttpModel(item)
					);
					this.setRadiologySelectionFormatter();

					const labOrder = this.flattenArray(this.patientWorkListOrder.map(item => item.lab));
					this.workListLabOrder = labOrder.map(item => WorkListOrderLabViewModel.mapFromHttpModel(item));
					this.setLabSelectionFormatter();

					const medicationOrder = this.flattenArray(this.patientWorkListOrder.map(item => item.medication));
					this.workListMedicationOrder = medicationOrder.map(item =>
						WorkListOrderMedicationViewModel.mapFromHttpModel(item)
					);
					this.setMedicationFormatter();

					const supplyOrder = this.flattenArray(this.patientWorkListOrder.map(item => item.supply));
					this.workListSupplyOrder = supplyOrder.map(item => WorkListOrderSupplyViewModel.mapFromHttpModel(item));
					this.setSupplyFormatter();

          const serviceOrder = this.flattenArray(this.patientWorkListOrder.map(item => item.service));
          this.workListServiceOrder = serviceOrder.map(item =>WorkListOrderProcedureServiceViewModel.mapFromHttpModel(item));
					this.setServiceFormatter();

          const nutritionMealOrders = this.flattenArray(this.patientWorkListOrder.map(item => item.nutrition));
          this.workNutritionMealOrder = nutritionMealOrders.map(item => WorkListOrderNutritionMealViewModel.mapFromHttpModel(item) )
					this.setNutritionFormatter();
					
          const customOrder = this.flattenArray(this.patientWorkListOrder.map(item => item.customs));
          this.workCustomOrder = customOrder.map(item => WorkListCustomViewModel.mapFromHttpModel(item))
					this.setCustomOrderFormatter();

          const autocharge = this.flattenArray(this.patientWorkListOrder.map(item => item.auto_charge));
					this.workAutoChargeOrder = autocharge.map(item => AutoChargeListViewModel.mapFromHttpModel(item));
          
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	private setRadiologySelectionFormatter() {
		this.selectedTestInRadiology.clear();
		this.radiologyRowResourceSelection.clear();
    this.selectedRadiologyTest = [];
		this.rowRadiologySelectionFormatter = {
			disabled: (rowData: WorkListOrderRadiologyViewModel) =>
				rowData?.order_item_status === PatientOrderStatusEnum.CANCELLED || rowData.is_off === 1 || rowData.acknowledge_status === 1
		};
		const acknowledgeRadiology: WorkListOrderRadiologyViewModel[] = [];
		this.workListRadiologyOrder.map(item => {
			if (item.acknowledge_status === 1) {
				acknowledgeRadiology.push(item);
			}
			if (item.radiology_test_status === 1) {
				this.selectedTestInRadiology.add(item.order_item_id);
        this.selectedRadiologyTest.push(item.order_item_id)
			}
		});
		this.radiologyRowResourceSelection.select(...acknowledgeRadiology);
	}

	private setLabSelectionFormatter() {
		this.selectedTestInLab.clear();
		this.labRowResourcesSelection.clear();
    this.selectedLabTest = [];
		this.rowLabSelectionFormatter = {
			disabled: (rowData: WorkListOrderLabViewModel) => rowData?.order_item_status === PatientOrderStatusEnum.CANCELLED || rowData.is_off === 1 || rowData.acknowledge_status === 1
		};
		const acknowledgeLab: WorkListOrderLabViewModel[] = [];
		this.workListLabOrder.map(item => {
			if (item.acknowledge_status === 1) {
				acknowledgeLab.push(item);
			}
			if (item.lab_test_status === 1) {
				this.selectedTestInLab.add(item.order_item_id);
        this.selectedLabTest.push(item.order_item_id);
			}
		});
		this.labRowResourcesSelection.select(...acknowledgeLab);
	}

	private setMedicationFormatter() {
		this.medicationRowResourcesSelection.clear();
		this.rowMedicationSelectionFormatter = {
			disabled: (rowData: WorkListOrderMedicationViewModel) =>
				rowData?.pharmacy_status?.name === OPDPharmacyStatusEnum.CANCELED || rowData.is_off === 1 || rowData.acknowledge_status === 1
		};
		const acknowledgeMedication: WorkListOrderMedicationViewModel[] = [];
		this.workListMedicationOrder.map(item => {
			if (item.acknowledge_status === 1) {
				acknowledgeMedication.push(item);
			}
		});
		this.medicationRowResourcesSelection.select(...acknowledgeMedication);
	}

	private setSupplyFormatter() {
		this.supplyRowResourcesSelection.clear();
		this.rowSupplySelectionFormatter = {
			disabled: (rowData: WorkListOrderSupplyViewModel) =>
				rowData?.pharmacy_status?.name === OPDPharmacyStatusEnum.CANCELED || rowData.is_off === 1 || rowData.acknowledge_status === 1
		};

		const acknowledgeSupply: WorkListOrderSupplyViewModel[] = [];
		this.workListSupplyOrder.map(item => {
			if (item.acknowledge_status === 1) {
				acknowledgeSupply.push(item);
			}
		});

		this.supplyRowResourcesSelection.select(...acknowledgeSupply);
	}

	private setServiceFormatter() {
		this.selectedDoneService.clear();
    this.serviceRowResourcesSelection.clear();
    this.selectedDoneStatus = []
		this.rowServicesSelectionFormatter = {
			disabled: (rowData: WorkListOrderProcedureServiceViewModel) => 
        rowData.order_item_status === PatientOrderStatusEnum.CANCELLED || rowData.is_off === 1 || rowData.acknowledge_status === 1
		};

		const acknowledgeService: WorkListOrderProcedureServiceViewModel[] = [];
		this.workListServiceOrder.map(item => {
			if (item.acknowledge_status === 1) {
				acknowledgeService.push(item);
			}

			if (item.service_done_status === 1) {
				this.selectedDoneService.add(item.order_item_id);
        this.selectedDoneStatus.push(item.order_item_id)
			}
		});
		this.serviceRowResourcesSelection.select(...acknowledgeService);
	}

	private setNutritionFormatter() {
    this.nutritionRowResourcesSelection.clear();
    this.rowNutritionSelectionFormatter = {
      disabled: (rowData: WorkListOrderNutritionMealViewModel) =>
        rowData.order_item_status === PatientOrderStatusEnum.CANCELLED || rowData.is_off === 1 || rowData.acknowledge_status === 1
    }
		const acknowledgeNutrition: any[] = [];
		this.workNutritionMealOrder.map(item => {
			if (item.acknowledge_status === 1) {
				acknowledgeNutrition.push(item);
			}
		});
		this.nutritionRowResourcesSelection.select(...acknowledgeNutrition);
	}

	private setCustomOrderFormatter() {
		const acknowledgeCustomOrder: any[] = [];
    this.rowCustomSelectionFormatter = {
      disabled: (rowData: WorkListCustomViewModel) =>
        rowData.order_item_status === PatientOrderStatusEnum.CANCELLED || rowData.is_off === 1 || rowData.acknowledge_status === 1
    }
		this.workCustomOrder.map(item => {
			if (item.acknowledge_status === 1) {
				acknowledgeCustomOrder.push(item);
			}
		});
		this.customRowResourcesSelection.select(...acknowledgeCustomOrder);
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

	public decreaseDate(): void {
		this.viewDate = moment(this.viewDate).add(-1, "days").toDate();
		this.getOrderList();
	}

	public increaseDate(): void {
		this.viewDate = moment(this.viewDate).add(1, "days").toDate();
		this.getOrderList();
	}

	public inputDateChanged(selectedDate: { date: Date | null; viewMode: "day" | "month" | "year" }) {
		if (!selectedDate.date) return;

		this.viewDate = selectedDate.date;
		this.getOrderList();
	}

	public selectingStatus(data: IChipSet) {
		if (data.id && typeof data.id === "number") {
			this.pageConfig.order_type = data.id;
			this.getOrderList();
		}
	}

	public medicationCheckIn(data: WorkListOrderMedicationViewModel) {
		const payload = {
			staff_uuid: this.authenticationService.currentUser.isSuperAdmin
				? this.authenticationService.currentUser.idUlid
				: this.authenticationService.currentUser.staffIdUlid,
			staff_name: `${this.authenticationService.currentUser.firstName} ${this.authenticationService.currentUser.lastName}`,
			patient_uuid: this.currentVisit?.patientIdUlid ?? "",
			item_id: data.order_item_id,
			order_date: data.created_at ? parseDate(data.created_at, "DD-MM-YYYY", "DD-MM-YYYY") : ""
		};
		this.patientOrderService
			.medicationCheck(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("item_updated_successfully", {}, "ipd");
					this.getOrderList();
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}



	checkAcknowledge(type:string, itemsDetails:any = []): void {
    if(itemsDetails.length > 0){
      this.acknowledgePayloads[type] = itemsDetails;
    }else {
      delete this.acknowledgePayloads[type];
    }

    console.log(this.acknowledgePayloads)
	}

  

	sendAcknowledgments(): void {
    if(!this.isSelectedAcknowledgments){
      return
    }
		const payload:any ={
      staff_uuid: this.authenticationService.currentUser.isSuperAdmin
      ? this.authenticationService.currentUser.idUlid
      : this.authenticationService.currentUser.staffIdUlid,
       staff_name: `${this.authenticationService.currentUser.firstName} ${this.authenticationService.currentUser.lastName}`,
       work_list_request : this.flattenArray([...Object.values(this.acknowledgePayloads)])
    }

		this.patientOrderService
			.sendAcknowledgments(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("item_updated_successfully", {}, "ipd");
					this.getOrderList();
          this.acknowledgePayloads = {};
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
		this.accumulatedAcknowledgments.clear();
	}

	public selectAllOrders(): void {
    this.selectedAll = !this.selectedAll;
		const allAreSelected = !this.selectedAll;
		this.toggleSelection(this.radiologyRowResourceSelection, this.workListRadiologyOrder, allAreSelected, 'radiology');
		this.toggleSelection(this.labRowResourcesSelection, this.workListLabOrder, allAreSelected , 'lab');
		this.toggleSelection(this.medicationRowResourcesSelection, this.workListMedicationOrder, allAreSelected, 'medication');
		this.toggleSelection(this.supplyRowResourcesSelection, this.workListSupplyOrder, allAreSelected, 'supply');
		this.toggleSelection(this.serviceRowResourcesSelection, this.workListServiceOrder, allAreSelected, 'service');
		this.toggleSelection(this.nutritionRowResourcesSelection, this.workNutritionMealOrder, allAreSelected, 'nutrition');
		this.toggleSelection(this.customRowResourcesSelection, this.workCustomOrder, allAreSelected, 'custom');
	}



	private toggleSelection(selectionModel: SelectionModel<any>, data: any[], allAreSelected: boolean , type:string): void {
		if (allAreSelected) {
			selectionModel.clear();
      const alreadyAcknowledge:any = [];
      data.forEach(item => {
        if(item.acknowledge_status === 1){
          alreadyAcknowledge.push(item);
        }
      });
      selectionModel.select(...alreadyAcknowledge);
      this.checkAcknowledge(type, [])

      this.selectedTestInLab.clear();
      this.selectedDoneService.clear();
      this.selectedTestInRadiology.clear();
		} else {
      const mappedData:any = []
      const acknowledgePayload:any = [];
      data.forEach(item => {
        if(item.order_item_status !== PatientOrderStatusEnum.CANCELLED && item.is_off === 0 && item.acknowledge_status === 0){
          mappedData.push(item);
          const payloadItems = {
            item_type: type,
            acknowledge_status: 1,
            item_id: type === 'custom' ? item.id :  item.order_item_id,
          }
          acknowledgePayload.push(payloadItems);
        }
      });
			selectionModel.select(...mappedData);
      this.checkAcknowledge(type, acknowledgePayload)
		}
	}

  acknowledgeTest(type: string, itemsDetails:any = []){
    // this.isLoading = true;
    const payload:any ={
      staff_uuid: this.authenticationService.currentUser.isSuperAdmin
      ? this.authenticationService.currentUser.idUlid
      : this.authenticationService.currentUser.staffIdUlid,
       staff_name: `${this.authenticationService.currentUser.firstName} ${this.authenticationService.currentUser.lastName}`,
       work_list_request : itemsDetails
    }

		this.patientOrderService
			.sendAcknowledgments(payload)
			.pipe(this.pickFirstOrUntil(),finalize(() => (this.isLoading = false)))
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("item_updated_successfully", {}, "ipd");
					this.getOrderList();
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
  }
 
message = (row: any): Observable<string> => {
  return row.acknowledge_status
    ? this.translocoService.selectTranslate("acknowledge_by", {updated_by:row.updated_by_name, updated_at:row.updated_at}, "ipd")
    : of('');
};



}

