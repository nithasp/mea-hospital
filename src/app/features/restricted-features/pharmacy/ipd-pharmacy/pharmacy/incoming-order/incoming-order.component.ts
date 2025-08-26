import { addDuration, getCurrentDateTime, getCurrentLocalDateTime, parseDate } from '@shared/functions/date.functions';
import { SelectionModel } from '@angular/cdk/collections';
import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { BaseComponent } from '@shared/components/base/base.component';
import { IPD_PHARMACY_CONFIG } from '@shared/constants/ipd-pharmacy-config';
import { OrderTypeEnum } from '@shared/enums/ipd-order-sheet.enm';
import { OPDPharmacyStatusEnum } from '@shared/enums/phamracy-opd.enum';
import { IIPDPharmacyMedProfile } from '@shared/models/interfaces/http/IIPDPharmacyMedProfile';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { ITableRowDisabler } from '@ui/tables/generic-table/model/generic-table.model';
import { isAfter } from '@shared/functions/date.functions';
import { IPDPharmacyStateService } from '@shared/services/local-services/state/ipd-pharmacy-state.service';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { Observable, finalize, merge } from 'rxjs';
import { IPDPharmacyPatientOrderViewModel } from '@shared/models/view/ipd.pharmacy.orderlist.view';
import { IPDPharmacyDosageForm, IPDPharmacyDosageFormArray, MedicationPrescriptionFormArray } from '@shared/models/forms/IPDPharmacyDosage.from';
import { MedicationPrescriptionForm, MedicationPrescriptionFormModel } from '@shared/models/forms/patient-order-medication-prescription.form';
import { TranslocoService } from '@jsverse/transloco';
import { PatientOrderPayload } from '@shared/models/payload/patient-order.payload';
import { IPDPharmacyMedProfileViewModel } from '@shared/models/view/medProfile.view';
import { formatLocalDate } from '@shared/functions/date.functions';
import { NUMBER_REGEXP } from '@shared/constants/regexp';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { PrescriptionConditionForm, PrescriptionConditionFormModel } from '@shared/models/forms/corp-pharmacy-item.form';
import { IPrescriptionCondition } from '@shared/models/interfaces/http/ICorpPharmacyItem';
import { BillingStatusEnum } from '@shared/enums/billing-status.enum';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';

@Component({
	selector: 'app-incoming-order',
	templateUrl: './incoming-order.component.html',
	styleUrls: ['./incoming-order.component.scss']
})
export class IncomingOrderComponent extends BaseComponent implements OnInit, AfterViewInit {

	public listingTabs: { tabName: string; icon: string; path: string; key: string }[] = [];
	public isLoading: boolean = false;
	public activeTab: string = "med_profile";
	public showActiveItems = new FormControl<boolean>(true);
	public inputDate = new FormControl<string>(getCurrentDateTime());
	public itemStatusOptions: Array<AutoCompleteOption<string>> = [];
	public pharmacyStatusList: Array<AutoCompleteOption<IEnumData>> = [];
	public statusControl: FormControl<number> = new FormControl();
	public IPDPharmacyConfig = IPD_PHARMACY_CONFIG;
	public rowSelectionFormatter: any = {};
	public currentAdmissionNumber: string;
	public currentPatientUUID: string;
	public outletId: number;
	public rowResourceSelection: SelectionModel<IIPDPharmacyMedProfile> = new SelectionModel<IIPDPharmacyMedProfile>(
		true,
		[],
		false,
		(o1, o2) => o1.order_item_id === o2.order_item_id
	);
	public medProfileMedicationOrder: IPDPharmacyMedProfileViewModel[] = [];
	public orderTypeEnum = OrderTypeEnum;
	public opdPharmacyStatusEnum = OPDPharmacyStatusEnum;
	public currentDate = getCurrentLocalDateTime('DD-MM-YYYY');
	public currentDateInputFormate = getCurrentLocalDateTime('YYYY-MM-DD')
	public nextWeekDate: string;
	public visitOutletObservable$: Observable<IPDPharmacyPatientOrderViewModel | NurseStationJavaViewModel | null>;
	public dosageFormArray: FormGroup<IPDPharmacyDosageFormArray>;
	public isAddToOrder: boolean;
	public prescriptionFormArray: FormGroup<MedicationPrescriptionFormArray>;
	public selectedOrderDate: string;
	public selectedStatusList: number[];
	public medProfileRowDisabler: ITableRowDisabler = {};
	orderItemIds: number[] = [];
	billingStatus: string | null;
	public currentVisitDetails: VisitViewModel | null;
	public isSavingOrder: boolean = false;
	public isMedProfileLoading: boolean = false;

	get dosageForm(): FormArray<FormGroup<IPDPharmacyDosageForm>> {
		return this.dosageFormArray.controls.items;
	}

	get prescriptionForm(): FormArray<FormGroup<MedicationPrescriptionForm>> {
		return this.prescriptionFormArray.controls.items;
	}
	constructor(
		private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
		private utilityService: UtilityService,
		private ipdPharmacyStateService: IPDPharmacyStateService,
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService
	) {
		super()
	}



	ngOnInit(): void {
		this.visitOutletObservable$ = merge(
			this.ipdPharmacyStateService._currentIPDVisit$,
			this.ipdPharmacyStateService._currentOutletInfo$
		);
		this.visitOutletObservable();
		this.dosageFormArray = this.fb.group(new IPDPharmacyDosageFormArray())
		this.prescriptionFormArray = this.fb.group(new MedicationPrescriptionFormArray());
		this.orderDataListener();

		this.itemStatusOptions = [{
			id: 'verify',
			value: 'verify',
			displayValue$: this.translocoService.selectTranslate("verify", {}, "pharmacy"),
			data: 'pharmacy_status'
		},
		{
			id: 'prepare_and_dispense',
			value: 'prepare_and_dispense',
			displayValue$: this.translocoService.selectTranslate("prepare_and_dispense", {}, "pharmacy"),
			data: 'pharmacy_status'
		},
		{
			id: 'complete',
			value: 'complete',
			displayValue$: this.translocoService.selectTranslate("complete", {}, "pharmacy"),
			data: 'pharmacy_status'
		}

		]
		this.getEnumData();
		this.statusControl.setValue(this.itemStatusOptions[0].id);
		this.nextWeekDate = addDuration(this.currentDateInputFormate, 1, "week").format('YYYY-MM-DD');
		this.visitChangeListener();
	}

	private orderDataListener() {
		this.inputDate.valueChanges.pipe(this.pickUntil()).subscribe({
			next: (res) => {
				if (res) {
					this.selectedOrderDate = formatLocalDate(res, "DD-MM-YYYY");
				}
			}
		})
	}

	private visitOutletObservable() {
		this.visitOutletObservable$.pipe(this.pickUntil()).subscribe((res: any) => {
			if (res?.admission_number && res.patient_uuid) {
				this.currentAdmissionNumber = res?.admission_number;
				this.currentPatientUUID = res.patient_uuid
			}
			if (!res?.admission_number && res?.id) {
				this.outletId = res?.station_id;
			}
			if (this.outletId && this.currentPatientUUID && this.currentAdmissionNumber) {
				this.getMedProfileOrders();
			}
		})
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.OPD_PHARMACY_PATIENT_ORDER_ITEM_STATUS })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.pharmacyStatusList = res ?? [];
					this.onPharmacyStatusChanges(this.itemStatusOptions[0]);
				}
			});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "med_profile",
					icon: "medication",
					path: "med_profile",
					key: this.IPDPharmacyConfig.MED_PROFILE.key
				},
				{
					tabName: "order",
					icon: "form-management",
					path: "order",
					key: this.IPDPharmacyConfig.ORDER.key
				},
			];
		}, 500);
	}


	public changeTab(event: string) {
		this.activeTab = event;
	}

	public showActiveItemToggle(data: MatSlideToggleChange) {
		this.ipdPharmacyStateService.setMedProfileStatus(data.checked);
		this.getMedProfileOrders();

	}

	public addToOrderButtonClicked() {
		this.isAddToOrder = !this.isAddToOrder;
	}

	handleRowSelectionChanged(selectedData: IPDPharmacyMedProfileViewModel[]) {
		this.orderItemIds = selectedData.map(item => item.order_item_id);

		this.dosageForm.controls.forEach(item => {
			const data = selectedData.find(element => element.order_type.name === this.orderTypeEnum.CONTINUE);

			if (item.controls.order_item_id.value && this.orderItemIds.includes(item.controls.order_item_id.value) && data) {
				item.controls.first_dose.setValidators([Validators.required, Validators.min(1), Validators.pattern(NUMBER_REGEXP)])
				item.controls.first_dose.updateValueAndValidity();
				item.controls.next_dose.setValidators([Validators.required, Validators.min(1), Validators.pattern(NUMBER_REGEXP)])
				item.controls.next_dose.updateValueAndValidity();
			} else {
				item.controls.first_dose.clearValidators();
				item.controls.first_dose.updateValueAndValidity();
				item.controls.next_dose.clearValidators();
				item.controls.next_dose.updateValueAndValidity();
			}
		})
	}

	public addToOrder(data: FormGroup<IPDPharmacyDosageFormArray>): void {
		const items = data.value.items || [];
		if (data.invalid) {
			return;
		}
		const payload = items
			.filter(item => item.order_item_id && typeof item.order_item_id === 'number' && this.orderItemIds.includes(item.order_item_id) && item.first_dose && item.next_dose	)
			.map(item => ({
				order_item_id: item.order_item_id,
				first_dose: item.first_dose,
				next_dose: item.next_dose
			}));

		if (payload.length === 0) {
			return;
		}

		this.isSavingOrder = true;

		this.ipdPharmacyWrapperService
			.addToOrder(payload)
			.pipe(this.pickFirstOrUntil(), finalize(() => this.isSavingOrder = false))
			.subscribe({
				next: () => {
					const msg = this.translocoService.translate("order_generated_successfully", {}, "pharmacy");
					this.getMedProfileOrders();
					this.utilityService.showSnackBarCloseLabel(msg);
				},
				error: err => {
					const errorMsg = err?.error?.data;
					this.utilityService.displayErrorSnackbarWithMessage(errorMsg);
				},
				// complete: () => this.isSavingOrder = false
			});
	}


	public onPharmacyStatusChanges(data: AutoCompleteOption<any>) {

		if (data?.id) {
			const selectedStatusList: number[] = [];
			switch (data.id) {
				case "verify":
					this.pharmacyStatusList.forEach(item => {
						if (item.value === OPDPharmacyStatusEnum.VERIFY) {
							selectedStatusList.push(item.id);
						}
					});
					break;

				case "prepare_and_dispense":
					this.pharmacyStatusList.forEach(item => {
						if (item.value === OPDPharmacyStatusEnum.DISPENSE) {
							selectedStatusList.push(item.id);
						}
					});
					break;

				case "complete":
					this.pharmacyStatusList.forEach(item => {
						if (item.value === OPDPharmacyStatusEnum.COMPLETED) {
							selectedStatusList.push(item.id);
						}
					});
					break;

				default:
					break;
			}
			this.selectedStatusList = selectedStatusList;
			const filters = {
				status: this.selectedStatusList,

			}
			this.ipdPharmacyStateService._orderFilter$.next(filters);
		}
	}



	private getMedProfileOrders() {
		const filters = {
			admission_ref: this.currentAdmissionNumber,
			active_items: this.showActiveItems.value ?? true,
			outlet_id: this.outletId,
			start_date: this.currentDate
		}

		this.isMedProfileLoading = true;

		this.ipdPharmacyWrapperService
			.getMedProfile(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.dosageFormArray.controls.items.clear();
					this.medProfileMedicationOrder = res ?? [];
					this.setMedProfileFormatter();
					this.medProfileMedicationOrder.map(item => {
						const newDosageForm = this.fb.group(new IPDPharmacyDosageForm());
						item.prescription_item.map(item => {
							const newPrescriptionForm = this.fb.group(new MedicationPrescriptionForm());
							const mappedData = MedicationPrescriptionFormModel.mapFromViewModel(item);
							newPrescriptionForm.patchValue(mappedData);
							mappedData.conditions.map(item => {
								const conditionForm = this.fb.group(new PrescriptionConditionForm())
								const mappedData = PrescriptionConditionFormModel.mapFromViewModel(item as IPrescriptionCondition);
								conditionForm.patchValue(mappedData)
								newPrescriptionForm.controls.conditions.push(conditionForm)
							})
							newDosageForm.controls.prescriptionItems.push(newPrescriptionForm)
						})
						newDosageForm.patchValue({
							first_dose: item.order_type?.name === this.orderTypeEnum.CONTINUE ? item.first_dose : 0,
							next_dose: item.order_type?.name === this.orderTypeEnum.CONTINUE ? item.next_dose : 0,
							order_item_id: item.order_item_id,
						})
						if (item.is_generate_order === 1) {
							this.orderItemIds.push(item.order_item_id);

							const formValidators = [];

							if (item.order_type.name === OrderTypeEnum.CONTINUE) formValidators.push(Validators.required, Validators.min(1), Validators.pattern(NUMBER_REGEXP));

							newDosageForm.controls.first_dose.setValidators(formValidators)
							newDosageForm.controls.first_dose.updateValueAndValidity();
							newDosageForm.controls.next_dose.setValidators(formValidators)
							newDosageForm.controls.next_dose.updateValueAndValidity();
						}
						this.dosageForm.push(newDosageForm)

					})
				},
				// error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
				complete: () => this.isMedProfileLoading = false
			})
	}


	private setMedProfileFormatter() {
		this.rowResourceSelection.clear();

		this.rowSelectionFormatter = {
			hideCheckbox: (rowData: IIPDPharmacyMedProfile) =>
				rowData?.order_type?.name !== this.orderTypeEnum.CONTINUE || rowData?.is_off === 1 || rowData?.order_item_status === this.opdPharmacyStatusEnum.CANCELED,
			disabled: (rowData: IIPDPharmacyMedProfile) => isAfter(this.currentDateInputFormate, parseDate(rowData.start_date_time, "DD-MM-YYYY", "YYYY-MM-DD")) || rowData.is_generate_order === 1 || rowData.is_off === 1,
		}
		const generatedMedication = this.medProfileMedicationOrder.filter(item => item.is_generate_order === 1);
		this.rowResourceSelection.select(...generatedMedication as any);

		this.medProfileRowDisabler = {
			disabled: (rowData: IIPDPharmacyMedProfile) => rowData.pharmacy_status.name === this.opdPharmacyStatusEnum.CANCELED
		}
	}

	public medicationUpdate(data: any) {
		this.updatePatientOrder(data.order_id, data.payload)
	}

	private updatePatientOrder(orderId: number, payload: PatientOrderPayload) {
		this.ipdPharmacyWrapperService
			.updatePatientOrder(orderId, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.getMedProfileOrders();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	offMedication(payload: any) {
		this.ipdPharmacyWrapperService.handleContinueOffMode(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.getMedProfileOrders();
					const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					const errorMsg = err?.error?.data;
					this.utilityService.displayErrorSnackbarWithMessage(errorMsg);
				}
			})
	}

	public dateChanges(date: any) {
		const formattedDate = formatLocalDate(date, "DD-MM-YYYY")
		const filter = {
			date: formattedDate,
			status: this.selectedStatusList
		}
		this.ipdPharmacyStateService._orderFilter$.next(filter)
	}
	private visitChangeListener() {
		this.ipdPharmacyStateService._currentVisitDetails$.pipe(this.pickUntil()).subscribe(res => {
			this.currentVisitDetails = res;
			this.billingStatus = this.currentVisitDetails?.billingStatus ? this.currentVisitDetails?.billingStatus : BillingStatusEnum.UNPAID
		});
	}
}
