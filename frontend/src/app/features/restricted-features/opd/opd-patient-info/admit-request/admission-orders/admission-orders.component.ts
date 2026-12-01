import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { Router } from "@angular/router";
import { PatientOrderForm, PatientOrderFormModel  } from "@shared/models/forms/patient-order.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { PatientOrderModule } from "../../patient-order/patient-order.module";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientOrderCreateComponent } from "src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order-create/patient-order-create.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { MatDialog } from "@angular/material/dialog";
import { MODAL_HEIGHT_LG, MODAL_WIDTH_MD, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ReorderModificationsComponent } from "../reorder-modifications/reorder-modifications.component";
import { ReorderComponent } from "../../patient-order/reorder/reorder.component";
import { PatientOrderFavoritesComponent } from "../../patient-order/patient-order-favorites/patient-order-favorites.component";
import { finalize } from "rxjs";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { compact, flatten } from "lodash";
import { PatientOrderCustomForm, PatientOrderCustomFormGroupModel } from "@shared/models/forms/patient-order-custom.form";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { IPlacedOrderSheetFilter } from "@shared/models/interfaces/filters/IPatientOrderFilter";

@Component({
	standalone: true,
	selector: "app-admission-orders",
	templateUrl: "./admission-orders.component.html",
	styleUrls: ["./admission-orders.component.scss"],
	providers: [PatientOrderHttpService, PatientOrderWrapperService, StaffHttpService, StaffWrapperService],
	imports: [
		CommonModule,
		ReactiveFormsModule,
		TranslocoModule,
		CardComponent,
		BlockInfoComponent,
		AccordionModule,
		IconComponent,
		ButtonComponent,
		PatientOrderModule
	]
})
export class AdmissionOrdersComponent extends BaseComponent implements OnInit {
  @ViewChild("patientOrderCreateComp") patientOrderCreateComp: PatientOrderCreateComponent;
  public reOrderData: PatientOrderViewModel[] = [];
  @Input() editOrderData: PatientOrderViewModel[] |any = [];
  @Output() formChanged = new EventEmitter<any>();

	public patientOrderForm: FormGroup<PatientOrderForm>;
	public resetCreateOrder: boolean = false;
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	public severityList: IChipSet[] = [];
	public reOrderList: any;
	public blockOrderMedication: boolean;
	public medicationOrderConfirmationList: string[] = [];
	public selectedCatalogs: IChipSet[] = [];
	public visitDetail: VisitViewModel = {} as any;
  public currentPatientVisit: VisitViewModel;
  public orderTypes: Array<AutoCompleteOption<any>> = [];
  public orderTypeColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[OrderTypeEnum.ONE_DAY]: StatusEnum.success,
			[OrderTypeEnum.CONTINUE]: StatusEnum.purple,
			[OrderTypeEnum.STATS]: StatusEnum.error,
			[OrderTypeEnum.HOME_MED]: StatusEnum.yellow
		})
	);
  readonly patientOrderTpeEnum = PatientOrderTpeEnum;
	public pageConfig: Partial<IPlacedOrderSheetFilter> = {};
	public isLoading:boolean = false;

	constructor(
		private fb: FormBuilder,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private router: Router,
		private sharedWrapperService: SharedWrapperService,
		private _ipdRequestStateService: IPDRequestStateService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private masterDataService: MasterDataService,
		private staffWrapperService: StaffWrapperService,
    private _opdWrapperService: OpdWrapperService,
    private opdRequestStateService: OPDRequestStateService,
	private matDialog: MatDialog
	) {
		super();
 
	}

	ngOnInit(): void {
    this.visitDetail = this._opdWrapperService.getCurrentVisit();
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res) {
          this.currentPatientVisit = res;
        
      }
  });
  console.log("current visit ", this.currentPatientVisit);
		this.getEnumData();
		this.getSeverityList();
		this.getOutlets();
		this.getMasterTypes();
		this.getStaffTypes();
    this.initializeForm()

		this.patientOrderForm.valueChanges.subscribe(value => {
		  this.formChanged.emit(value);
		});
		if(this.editOrderData?.pre_order){
			let orderData:any = this.editOrderData;
			const result = {
				...orderData,
				//organization_uuid: this.currentIpdVisit.organizationIdUlid,
				radiology: this.flattenArray(orderData?.pre_order?.radiology_item),
				lab: this.flattenArray(orderData?.pre_order?.lab_item),
				procedure: this.flattenArray(orderData?.pre_order?.service),
				supply: this.flattenArray(orderData?.pre_order?.supply),
				medication: this.flattenArray(orderData?.pre_order?.medication),
				nutrition: this.flattenArray(orderData?.pre_order?.nutrition),
				custom: this.flattenArray(orderData?.pre_order?.customs)
			};
			this.patientOrderForm = PatientOrderFormModel.getMappedForm(result, this.patientOrderForm, PatientOrderTpeEnum.ORDER_SHEET, false, true);
			this.patientOrderForm.updateValueAndValidity();
			setTimeout(() => {
				this.setSelectedCatalogs();
			}, TABLE_LOAD_DELAY);
		}
	}

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	getEnumData(): void {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.ORDER_TYPE })
			.pipe()
			.subscribe({
				next: res => {
          this.orderTypes = res ?? [];
					console.log(res);
				}
			});
	}

	private initializeForm() {
		this.patientOrderForm = this.fb.group(new PatientOrderForm());

		this.patientOrderForm.patchValue({
			patient_id: Number(this.visitDetail?.patientId),
			patient_uuid: this.visitDetail?.patientIdUlid,
			doctor_id: Number(this.visitDetail?.doctor?.id),
			doctor_uuid: this.visitDetail?.doctor?.idUlid,
			visit_id: this.visitDetail?.visitId,
			visit_uuid: this.visitDetail?.visitIdUlid,
			hospital_uuid: this.visitDetail?.institutionId,
			organization_uuid: this.visitDetail?.organizationIdUlid,
			// department_id: this.visitDetail.deptIdUlid,
			department_uuid: this.visitDetail?.deptIdUlid,
			patient_type: this.visitDetail?.visitOriginValue
		});
    this.patientOrderForm.updateValueAndValidity();
    this.setSelectedCatalogs();
	}

	public blockingOrder(eventData: boolean) {
		this.blockOrderMedication = eventData;
	}

	public medicationOrderConfirmation(testList: string[]) {
		this.medicationOrderConfirmationList = [...testList];
	}

	public setSelectedCatalog(event: IChipSet[]) {
		this.selectedCatalogs = [...event];
	}

	public getSeverityList() {
		this.sharedWrapperService
			.getSeverityChipSet({
				severity_module: "Radiology"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.severityList = response ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getOutlets() {
		this.patientOrderWrapperService
			.getOutletAutoCompeleteOptions({
				page_no: 1,
				page_size: 100,
				is_active: 1,
				sort_as: "desc",
				sort_on: "updated_at"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => (this.outletsList = res?.content ?? []),
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getMasterTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.masterTypes = response;
				}
			});
	}

	private getStaffTypes() {
		this.staffWrapperService
			.getStaffType(true, StaffTypeEnum.NURSE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response;
				}
			});
	}

  private setSelectedCatalogs() {
		if (this.patientOrderCreateComp) {
		  this.patientOrderCreateComp.catalogChips.forEach(row => {
			if (row.id === "radiology" && this.patientOrderForm.controls.radiology.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}
	
			if (row.id === "lab" && this.patientOrderForm.controls.lab.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}
	
			if (row.id === "supply" && this.patientOrderForm.controls.supply.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}
	
			if (row.id === "procedure_service" && this.patientOrderForm.controls.procedure.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}
	
			if (row.id === "medication" && this.patientOrderForm.controls.medication.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}
	
			if (row.id === "nutrition" && this.patientOrderForm.controls.nutrition.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}

			if (row.id === "custom" && this.patientOrderForm.controls.custom.controls.items.length) {
				this.patientOrderCreateComp.catalogClicked(row);
			  }
		  });
		}
	  }

	  public getOrderData(){
		this.isLoading = true;		
		this.pageConfig.admission_id = this.currentPatientVisit.admissionId ?? this.currentPatientVisit.admitRequestId;
		// if(this.pageConfig.admission_id){
		// 	this.pageConfig.admission_number = this.currentPatientVisit.admissionNo;
		// }
		this.patientOrderWrapperService
		.getPlacedPatientOrdersSheet(this.pageConfig)
		.pipe(this.pickFirstOrUntil(),finalize(() => (this.isLoading = false)))
		.subscribe({
			next: res => {
				if (res) {
					this.reOrderData = res.content ?? [];
					this.reOrderData.forEach(row => {
						if (row.procedure.length > 0) {
							row.procedure.forEach(procedure => {
								procedure.order_no = row.order_no;
							});
						}
					});
				}
				this.openReorderModal();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	  }

	public openReorderModal(){
		this.matDialog.open(ReorderComponent,{
		  autoFocus: false,
		  width: MODAL_WIDTH_MD,
		  data: {
			orderData: [],
			severityList: this.severityList,
			outletsList: this.outletsList,
			masterTypes: this.masterTypes,
			staffTypes: this.staffTypes,
			ipdOnly:true
		  }
		})
		.afterClosed()
		.pipe(this.pickFirstOrUntil())
		.subscribe({
		  next: rowsData => {
			const sections = ['radiology', 'lab', 'supply', 'procedure_service', 'medication', 'nutrition'];
			sections.forEach(section => {
			rowsData[section]?.forEach((ele:any) => {
				
				if(ele.value.ipd_order_type === null || undefined){
					ele.value.ipd_order_type = this.orderTypes[0];
				}
			});
			});

			this.reOrderList = rowsData;
		  }
		})
	  }

	  public openFavoriteModal() {
		this.matDialog
			.open(PatientOrderFavoritesComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_MD,
				height: MODAL_HEIGHT_LG,
				data: {}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: rowsData => {
					if (rowsData) {
						this.patientOrderForm = PatientOrderFormModel.getMappedForm(rowsData, this.patientOrderForm, PatientOrderTpeEnum.ORDER_SHEET, false);
						this.setSelectedCatalogs();
					}
				}
			});
	}

}
