import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DATE_PAYLOAD_FORMAT, DATETIME_DISPLAY_FORMAT, DAYJS_DATE_FORMAT, TIME_RESPONSE_FORMAT } from '@shared/constants/date-time';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { OrderTypeEnum } from '@shared/enums/ipd-order-sheet.enm';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { formatTime, parseDate,formatDate,formatDateTime, formatLocalDate, concatDateTime } from '@shared/functions';
import { PrescriptionConditionForm, PrescriptionConditionFormModel } from '@shared/models/forms/corp-pharmacy-item.form';
import { PatientOrderCustomForm, PatientOrderCustomFormGroupModel, PatientOrderCustomFormModel, PatientOrderCustomOrderForm } from '@shared/models/forms/patient-order-custom.form';
import { PatientOrderLabForm, PatientOrderLabFormModel } from '@shared/models/forms/patient-order-lab.form';
import { MedicationPrescriptionForm, MedicationPrescriptionFormModel } from '@shared/models/forms/patient-order-medication-prescription.form';
import { PatientOrderMedicationForm, PatientOrderMedicationFormModel } from '@shared/models/forms/patient-order-medication.form';
import { PatientOrderNutritionFormGroup, PatientOrderNutritionFormGroupModel } from '@shared/models/forms/patient-order-nutrition.form';
import { PatientOrderProcedureForm, PatientOrderProcedureFormModel } from '@shared/models/forms/patient-order-procedure.form';
import { PatientOrderRadiologyForm, PatientOrderRadiologyFormModel } from '@shared/models/forms/patient-order-radiology.form';
import { PatientOrderSupplyForm, PatientOrderSupplyFormModel } from '@shared/models/forms/patient-order-supply.form';
import { PatientOrderForm, PatientOrderFormModel } from '@shared/models/forms/patient-order.form';
import { IPageableData } from '@shared/models/interfaces/base/IBase';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { IpdOrderSheetPayload } from '@shared/models/payload/ipd-order-sheet.payload';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { PatientOrderCreateComponent } from 'src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order-create/patient-order-create.component';
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";

@Component({
  selector: 'app-placed-orders-sheet-edit',
  templateUrl: './placed-orders-sheet-edit.component.html',
  styleUrls: ['./placed-orders-sheet-edit.component.scss']
})
export class PlacedOrdersSheetEditComponent extends BaseComponent implements OnChanges ,OnInit  {
  @Input() editData: { patchData: any, event: any, admission_id: any,orderId:any };
  public patientOrderForm: FormGroup<PatientOrderForm>;
  @Input() type: string;
  @ViewChild("patientOrderCreateComp") patientOrderCreateComp: PatientOrderCreateComponent;
  public resetCreateOrder: boolean = false;
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	public severityList: IChipSet[] = [];
  public orderTypes: Array<AutoCompleteOption<any>> = [];
	public orderTypeColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[OrderTypeEnum.ONE_DAY]: StatusEnum.success,
			[OrderTypeEnum.CONTINUE]: StatusEnum.purple,
			[OrderTypeEnum.STATS]: StatusEnum.error,
			[OrderTypeEnum.HOME_MED]: StatusEnum.yellow
		})
	);
  public blockOrderMedication: boolean;
  public reOrderList: any;
  public selectedCatalogs: IChipSet[] = [];
  public medicationOrderConfirmationList: string[] = [];
  @Output() editDone = new EventEmitter<any>();
  public isLoading : boolean = false;
  readonly patientOrderTpeEnum = PatientOrderTpeEnum;
  formattedDateTime: any;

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
		private _cdr: ChangeDetectorRef
	) {
		super();
	}

  ngOnChanges(changes: SimpleChanges): void {
    if(changes["type"]) {
      this.patchSingleFieldOnly();
    }
  }

  ngOnInit(): void {
	this.getEnumData();
	this.getSeverityList();
	this.getOutlets();
	this.getMasterTypes();
	this.getStaffTypes();
  }

  patchSingleFieldOnly(){
	this.patientOrderForm = this.fb.group(new PatientOrderForm());
	this.patientOrderForm.patchValue({
		patient_id: Number(this.editData?.patchData?.patient_id),
		patient_uuid: this.editData?.patchData?.patient_uuid,
		doctor_id: this.editData?.patchData?.doctor_id,
		doctor_uuid: this.editData?.patchData?.doctor_uuid,
		visit_id: this.editData?.patchData?.visitId,
		visit_uuid: this.editData?.patchData?.visit_uuid,
		hospital_uuid: this.editData?.patchData?.hospital_uuid,
		department_uuid: this.editData?.patchData?.department_uuid,
		patient_type: this.editData?.patchData?.patient_type,
	})
	  if (this.type === 'radiology') {
		  const newFG = this.fb.group(new PatientOrderRadiologyForm());
		  newFG.patchValue(PatientOrderRadiologyFormModel.mapFromViewModel(this.editData?.event));
		  newFG.controls.ipd_start_date.setValue(parseDate(this.editData?.event?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		  newFG.controls.ipd_end_date.setValue(this.editData?.event?.end_date_time);
		  newFG.controls.ipd_start_time.setValue(formatTime(this.editData?.event?.start_date_time.split(' ')[1], TIME_RESPONSE_FORMAT) ?? null);
		  newFG.controls.ipd_note.setValue(this.editData?.event?.note);
		  newFG.controls.created_by.setValue(this.editData?.event?.created_by);
		  newFG.controls.on_behalf_data.setValue(this.editData?.event?.on_behalf);  //on_behalf
		  this.patientOrderForm.controls.radiology.controls.items.push(newFG);
	  }
	  if (this.type === 'lab') {
		  const newFG = this.fb.group(new PatientOrderLabForm());
		  newFG.patchValue(PatientOrderLabFormModel.mapFromViewModel(this.editData?.event));
		  newFG.controls.ipd_start_date.setValue(parseDate(this.editData?.event?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		  newFG.controls.ipd_end_date.setValue(this.editData?.event?.end_date_time);
		  newFG.controls.ipd_start_time.setValue(formatTime(this.editData?.event?.start_date_time.split(' ')[1], TIME_RESPONSE_FORMAT) ?? null);
		  newFG.controls.ipd_note.setValue(this.editData?.event?.note);
		  newFG.controls.created_by.setValue(this.editData?.event?.created_by);
		  newFG.controls.on_behalf_data.setValue(this.editData?.event?.on_behalf);  //on_behalf
		  this.patientOrderForm.controls.lab.controls.items.push(newFG);
	  }	
	  if (this.type === 'medication') {
		const newFG = this.fb.group(new PatientOrderMedicationForm());
		newFG.patchValue(PatientOrderMedicationFormModel.mapFromViewModel(this.editData?.event));
		if(this.editData?.event?.start_date_time || this.editData?.event?.end_date_time){
		newFG.controls.ipd_start_date.setValue(parseDate(this.editData?.event?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		newFG.controls.ipd_end_date.setValue(parseDate(this.editData?.event?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		this.editData?.event?.start_date_time !== null ? 
		newFG.controls.ipd_start_time.setValue(formatTime(this.editData?.event?.start_date_time.split(' ')[1], TIME_RESPONSE_FORMAT) ?? null) 
		: newFG.controls.ipd_start_time.setValue(null);
		}
		newFG.controls.ipd_note.setValue(this.editData?.event?.note);

		this.editData?.event.prescription_item.forEach((prescription_item: any) => {
			const newPrescriptionFG = this.fb.group(new MedicationPrescriptionForm());
			newPrescriptionFG.patchValue(MedicationPrescriptionFormModel.mapFromViewModel(prescription_item));
			prescription_item.conditions.forEach((condition: any) => {
				const newConditionItem = this.fb.group(new PrescriptionConditionForm());
				newConditionItem.patchValue(PrescriptionConditionFormModel.mapFromViewModel(condition));
				newPrescriptionFG.controls.conditions.push(newConditionItem);
			});
			newFG.controls.prescription_item.push(newPrescriptionFG);
		});

		newFG.controls.created_by.setValue(this.editData?.event?.created_by);
		newFG.controls.on_behalf_data.setValue(this.editData?.event?.on_behalf);  //on_behalf
		this.patientOrderForm.controls.medication.controls.items.push(newFG);
	 }
	 if (this.type === 'supply') {
		const newFG = this.fb.group(new PatientOrderSupplyForm());
		newFG.patchValue(PatientOrderSupplyFormModel.mapFromViewModel(this.editData?.event));
    this.formattedDateTime = this.formattingDateTime(this.editData?.event.start_date_time)
    newFG.controls.ipd_start_date.setValue(parseDate(this.formattedDateTime, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		newFG.controls.ipd_end_date.setValue(parseDate(this.editData?.event?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		newFG.controls.ipd_start_time.setValue(formatTime(this.formattedDateTime.split(' ')[1], TIME_RESPONSE_FORMAT) ?? null);
		newFG.controls.ipd_note.setValue(this.editData?.event?.note);
		newFG.controls.ipd_order_type.setValue(this.editData?.event?.order_type);
		newFG.controls.created_by.setValue(this.editData?.event?.created_by_name);
		newFG.controls.on_behalf_data.setValue(this.editData?.event?.on_behalf);  //on_behalf
		this.patientOrderForm.controls.supply.controls.items.push(newFG);
	 }
	 if (this.type === 'service') {
		const newFG = this.fb.group(new PatientOrderProcedureForm());
		newFG.patchValue(PatientOrderProcedureFormModel.mapFromViewModel(this.editData?.event));
    this.formattedDateTime = this.formattingDateTime(this.editData?.event.start_date_time)
    newFG.controls.ipd_start_date.setValue(parseDate(this.formattedDateTime, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		newFG.controls.ipd_end_date.setValue(parseDate(this.editData?.event?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		newFG.controls.ipd_start_time.setValue(formatTime(this.formattedDateTime.split(' ')[1], TIME_RESPONSE_FORMAT) ?? null);
		newFG.controls.ipd_note.setValue(this.editData?.event?.note);
		newFG.controls.ipd_order_type.setValue(this.editData?.event?.order_type);
		newFG.controls.created_by.setValue(this.editData?.event?.created_by_name);
		newFG.controls.on_behalf_data.setValue(this.editData?.event?.on_behalf);  //on_behalf
		this.patientOrderForm.controls.procedure.controls.items.push(newFG);
	}
	if (this.type === 'nutrition') {   
		const newFG = this.fb.group(new PatientOrderNutritionFormGroup());
		newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(this.editData?.event));
    this.formattedDateTime = this.formattingDateTime(this.editData?.event.start_date_time)
	 	newFG.controls.ipd_start_date.setValue(parseDate(this.formattedDateTime, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
		newFG.controls.ipd_end_date.setValue(parseDate(this.editData?.event?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
	 	newFG.controls.ipd_start_time.setValue(formatTime(this.formattedDateTime.split(' ')[1], TIME_RESPONSE_FORMAT) ?? null);
		 newFG.controls.ipd_note.setValue(this.editData?.event?.note);
		 newFG.controls.created_by.setValue(this.editData?.event?.created_by);
		 newFG.controls.on_behalf_data.setValue(this.editData?.event?.on_behalf);  //on_behalf
		this.patientOrderForm.controls.nutrition.controls.items.push(newFG);
	}	

  if (this.type === 'custom') {
    const newFG = this.fb.group(new PatientOrderCustomForm());
    newFG.patchValue(PatientOrderCustomFormGroupModel.mapFromViewModel(this.editData?.event));
    newFG.controls.start_date.setValue(parseDate(this.editData?.event?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
    newFG.controls.end_date.setValue(parseDate(this.editData?.event?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) ?? null);
    newFG.controls.start_time.setValue(formatTime(this.editData?.event?.start_date_time.split(' ')[1], TIME_RESPONSE_FORMAT) ?? null);
    newFG.controls.note.setValue(this.editData?.event?.note);
    newFG.controls.created_by.setValue(this.editData?.event?.created_by);
    newFG.controls.on_behalf_data.setValue(this.editData?.event?.on_behalf); 
    newFG.controls.request.setValue(this.editData?.event?.special_request);
    newFG.controls.assigned_id.setValue(this.editData?.event?.nurse_uuid);
    this.patientOrderForm.controls.custom.controls.items.push(newFG);
  }
	setTimeout(() => {
        this.setSelectedCatalogs()
      }, 100);		
  }

  public blockingOrder(eventData: boolean) {
		this.blockOrderMedication = eventData;
	}

  public setSelectedCatalog(event: IChipSet[]) {
		this.selectedCatalogs = [...event];
	}

  public medicationOrderConfirmation(testList: string[]) {
		this.medicationOrderConfirmationList = [...testList];
	}

	getEnumData(): void {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.ORDER_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.orderTypes = res ?? [];
				}
			});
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

	private showMedicationOrderConfirmation() {
		const confirmationMessageList = this.medicationOrderConfirmationList.filter(text => text !== "");
		const messages = confirmationMessageList.map((text, index) => `${index + 1}.) ${text}`);
		const successMessage = this.translocoService.translate("order_placed_successfully", {}, "opd");
		messages.unshift(successMessage);
		this.utilityService.showSnackBarCloseLabel(messages.toString());
	}

	public resetPlaceOrderForm() {
		//this.initializeForm();
		this.resetCreateOrder = !this.resetCreateOrder;
		this.selectedCatalogs = [];
    this.editDone.emit('reset');
	}

	saveEditedData() {
		let payload:any = IpdOrderSheetPayload.mapFromFormModel(this.patientOrderForm.getRawValue() as PatientOrderFormModel);
		payload.admission_id = this.editData?.admission_id;
		// payload.station_name = this.editData?.patchData?.station_name;
		// payload.station_uuid = this.editData?.patchData?.station_uuid;
		if (this.type === 'radiology') {
			this.deleteKeys(payload, ['medication', 'lab', 'nutrition', 'service', 'supply', 'custom'])
		}
		if (this.type === 'lab') {
			this.deleteKeys(payload, ['medication', 'radiology', 'nutrition', 'service', 'supply', 'custom'])
		}
		if (this.type === 'medication') {
			this.deleteKeys(payload, ['radiology', 'lab', 'nutrition', 'service', 'supply', 'custom'])
		}
		if (this.type === 'supply') {
			this.deleteKeys(payload, ['medication', 'lab', 'nutrition', 'service', 'radiology', 'custom'])
		}
		if (this.type === 'service') {
			this.deleteKeys(payload, ['medication', 'lab', 'nutrition', 'radiology', 'supply', 'custom'])
		}
		if (this.type === 'nutrition') {
			this.deleteKeys(payload, ['medication', 'lab', 'radiology', 'service', 'supply', 'custom'])
		}

    if (this.type === 'custom') {
			this.deleteKeys(payload, ['medication', 'lab', 'radiology', 'service', 'supply', 'nutrition'])
		}
		//console.log(payload, 'PL', this.editData);
		this.isLoading = true;
		this.patientOrderWrapperService.editPatientOrderById(this.editData.orderId, payload)
			.subscribe({
				next: res => {
					if (this.medicationOrderConfirmationList.length > 0) {
						this.showMedicationOrderConfirmation();

						this.medicationOrderConfirmationList = [];
					}
					const msg = res.data.toString();
					this.utilityService.showSnackBarCloseLabel(msg);
					this.isLoading = false;
					this.editDone.emit('reset');
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

  deleteKeys(obj:any, keys:any) {
   return keys.forEach((key:any) => {
        delete obj[key];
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

	  deleteClicked(event:any){
		this.resetPlaceOrderForm();
	  }

    formattingDateTime(date:any){
      const formattedDate= parseDate(date, DAYJS_DATE_FORMAT,DATE_PAYLOAD_FORMAT)
      const formattedTime= formatTime(date.split(" ")[1], TIME_RESPONSE_FORMAT)
      const formatDateTime=formatLocalDate(concatDateTime(formattedDate,formattedTime),DATETIME_DISPLAY_FORMAT)
    
      return formatDateTime;
    }
}
