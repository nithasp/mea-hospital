import { AfterViewInit, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { CURRENCY_SYMBOL, DEFAULT_DIALOG_WIDTH, DEFAULT_PAGE_SIZE, MODAL_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { PatientOrderStatusEnum } from '@shared/enums/patient-order-status.enum';
import { formatChipset } from '@shared/functions';
import { MedicationPrescriptionForm } from '@shared/models/forms/patient-order-medication-prescription.form';
import { PatientOrderMedicationFormModel } from '@shared/models/forms/patient-order-medication.form';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { ICorpCatalogPrescriptionCode } from '@shared/models/interfaces/http/ICorpCatalogPrescriptionCode';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { PharmacyOrderMedicationForm, PharmacyOrderMedicationFormModel, PharmacyOrderMedicationOrderForm } from '@shared/models/forms/pharmacy-order-medication.form';
import { CancelOrderComponent } from '../cancel-order/cancel-order.component';
import { IPharmacyOrderSlip } from '@shared/models/interfaces/http/IPharmacyOrderSlip';
import { sumBy } from 'lodash';
import { IPDPharmacyActionEnum, IPDPharmacyCategoryEnum, IPDPharmacyStatusEnum } from '@shared/enums/phamracy-ipd.enum';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { Status } from '@ui/shared-resources/computed-types/status.type';
import { PrintStickerComponent } from '../print-sticker/print-sticker.component';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { IPatientOrderCheckHistory } from '@shared/models/interfaces/http/IPatientOrderCheckHistory';
import { DueFormDialogComponent } from 'src/app/features/restricted-features/opd/opd-patient-info/patient-order/individual-order-tables/medication-orders/due-form-dialog/due-form-dialog.component';
import { HadFormComponent } from 'src/app/features/restricted-features/opd/opd-patient-info/patient-order/individual-order-tables/medication-orders/had-form/had-form.component';
import { DrugDueDailogComponent } from 'src/app/features/restricted-features/opd/opd-patient-info/patient-order/individual-order-tables/medication-orders/drug-due-dailog/drug-due-dailog.component';
import { PrintModalComponent } from '@shared/components/feature/print-modal/print-modal.component';
import { PatientOrderAlertsEnum } from '@shared/enums/patient-order-alerts.enum';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { IPDPharmacyStateService } from '@shared/services/local-services/state/ipd-pharmacy-state.service';
import { RevertToOpenComponent } from 'src/app/features/restricted-features/pharmacy/opd-pharmacy/pharmacy/incoming-orders/revert-to-open/revert-to-open.component';
import { ReturnMedicineDialogComponent } from '../return-medicine-dialog/return-medicine-dialog.component';

@Component({
  selector: 'app-pharmacy-medication-order',
  templateUrl: './pharmacy-medication-order.component.html',
  styleUrls: ['./pharmacy-medication-order.component.scss']
})
export class PharmacyMedicationOrderComponent extends BaseComponent implements AfterViewInit {

  @Input() medicationForm: FormGroup<PharmacyOrderMedicationOrderForm>;
  @Input() mode: "add" | "edit" = "edit";
  @Input() outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  @Input() title: string;
  @Input() iconColor: string;
  @Input() buttonColor: string;
  @Input() pharmacyItemStatus: Array<AutoCompleteOption<IEnumData>>;
	@Input() currentVisitDetails: VisitViewModel | null;

  @Output() updateClicked = new EventEmitter<FormGroup<PharmacyOrderMedicationForm>>();
  @Output() changeStatus: EventEmitter<{ status: string, row: PatientOrderMedicationFormModel }> = new EventEmitter<{ status: string, row: PatientOrderMedicationFormModel }>();
  @Output() reloadPatientOrder: EventEmitter<void>= new EventEmitter<void>();

  public isLoading: boolean = false;
  public columns: any[] = [];
  public isEdit: boolean = false;
  public patientOrderStatus = PatientOrderStatusEnum;

  public prescriptionCodeFilter: ICommonFiltersV2 = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
    is_active: 1,
    search_in: "prescription_code"
  };
  public pharmacyOrderSlip: IPharmacyOrderSlip;
	public currentAlertData: {
		alert: IPatientOrderCheckHistory
		medicationData: PharmacyOrderMedicationFormModel
	};
	public showAlertFlag: boolean = false;

  constructor(
    private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
    private utilityService: UtilityService,
    private fb: FormBuilder,
    private translocoService: TranslocoService,
    private matDialog: MatDialog,
    private ipdPharmacyStateService: IPDPharmacyStateService,
		private _patientOrderWrapperService: PatientOrderWrapperService,
  ) {
    super()
  }

  get rowsData(): FormArray<FormGroup<PharmacyOrderMedicationForm>> {
    return this.medicationForm.controls.items;
  }

  get formValues() {
    return this.rowsData.getRawValue();
  }


  ngAfterViewInit() {
    setTimeout(() => {
      this.setTableConfig();
    }, TABLE_LOAD_DELAY);
  }



  public medicationDurationChange(index: number, templateIndex: number) {
    const rowsData = this.rowsData.at(index).controls;

    if (!rowsData.drug_item_id.value) return;

    const currentRowData = rowsData.prescription_item.at(templateIndex);

    currentRowData.controls.medication_item_quantity.setValue(
    	(currentRowData.controls.medication_item_duration.value ?? 0) *
    		(currentRowData.controls.prescription_quantity.value ?? 1) *
    		(currentRowData.controls.frequency_quantity.value ?? 1)
    );

    this.calculateTotalPrice(index);

    this.updateClicked.emit();
  }

  public calculateTotalPrice(index: number) {
    const rowsData = this.rowsData.at(index).controls;

    if (!rowsData.drug_item_id.value) return;

    const totalQty = sumBy(rowsData.prescription_item.getRawValue(), item => item.medication_item_quantity ?? 0);
    this.rowsData.at(index).controls.price.setValue(
      Number(rowsData.medication_item_price.value) * totalQty
    );
    this.updateClicked.emit(this.rowsData.at(index));
  }


  public prescriptionTemplateCleared(itemIndex: number, templateIndex: number) {
    this.rowsData.at(itemIndex).controls.prescription_item.controls.at(templateIndex)?.patchValue({
      selected_prescription: null,
      prescription_code_id: null,
      prescription_code_name: null,
      route_action_id: null,
      route_action_name: null,
      prescription_quantity: null,
      prescription_unit: null,
      prescription_unit_name: null,
      frequency_id: null,
      frequency_name: null,
      frequency_quantity: null,
      intake_id: null,
      intake_id_name: null,
      intake_options: [],
      intake_options_name: [],
      prescription_template: null
    })
  }

  public formatKeywordData(row: any) {
    if (!row?.prescription_template) {
      const chipArr = [
        row.route_obj.action_name,
        `${row.dispensing_qty} ${row.dispensing_unit_obj.unit_english ?? ""}`,
        row.frequency_obj.frequency_name,
        `${row.intake_list_obj.intake_name}: ${row.intake_list_obj.intake_option_value
          .map((row: any) => row.intake_option_name)
          .join(",")}`
      ];
      return formatChipset(chipArr ?? []);
    } else {
      return formatChipset([]);
    }
  }


  public prescriptionCodeApi = (filters: ICommonFiltersV2 | any) => {
    return this.ipdPharmacyWrapperService.getAutoCompletePrescriptionCode(filters);
  };

  public prescriptionCodeFreeText(value: string) {
    return { id: null, value: value, data: { prescription_template: value } };
  }


  public getSelectedPrescriptionTag(prescriptionForm: FormGroup<MedicationPrescriptionForm>) {
    return prescriptionForm.controls.prescription_template.value ? [{ id: prescriptionForm.controls.prescription_template.value, value: prescriptionForm.controls.prescription_template.value, data: { prescription_template: prescriptionForm.controls.prescription_template.value } }] : []
  }

  public prescriptionChanged(
    selectedData: AutoCompleteOption<ICorpCatalogPrescriptionCode> | AutoCompleteOption<ICorpCatalogPrescriptionCode>[],
    index: number,
    templateIndex: number
  ) {
    if (selectedData && !Array.isArray(selectedData)) {
      const ipdTemplate = selectedData.data;

      if (ipdTemplate?.prescription_template) {
        this.rowsData
          .at(index)
          .controls.prescription_item.at(templateIndex)
          .patchValue({
            prescription_template: ipdTemplate.prescription_template,
            selected_prescription: ipdTemplate.prescription_template,
          });
      } else {
        this.rowsData
          .at(index)
          .controls.prescription_item.at(templateIndex)
          .patchValue({
            prescription_code_id: ipdTemplate.id,
            prescription_code_name: ipdTemplate.prescription_code,
            route_action_id: ipdTemplate.route,
            route_action_name: ipdTemplate.route_obj.action_name,
            prescription_quantity: ipdTemplate.dispensing_qty,
            prescription_unit: ipdTemplate.dispensing_unit,
            prescription_unit_name: ipdTemplate.dispensing_unit_obj.unit_english,
            frequency_id: ipdTemplate.frequency,
            frequency_name: ipdTemplate.frequency_obj.frequency_name,
            frequency_quantity: ipdTemplate.frequency_obj.quantity,
            intake_id: ipdTemplate.intake_list.intake_id,
            intake_id_name: ipdTemplate.intake_list_obj.intake_name,
            intake_options: ipdTemplate.intake_list.intake_option_id,
            intake_options_name: ipdTemplate?.intake_list_obj?.intake_option_value?.map((row: any) => row.intake_option_name) ?? [],
            prescription_template: null
          });
      }

    } else {
      this.rowsData.at(index).controls.prescription_item.at(templateIndex).reset();
    }
    if (this.mode === "edit") {
      this.valueUpdated(index);
    }
  }


  public getOutlets() {
    this.ipdPharmacyWrapperService.getOutletAutoCompeleteOptions({
      page_no: 1,
      page_size: 100,
      is_active: 1,
      sort_as: "desc",
      sort_on: "updated_at",
    }).pipe(this.pickFirstOrUntil()).subscribe({
      next: (res: any) => this.outletsList = res?.content ?? [],
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    });
  }


  public addRow(isAddPrescription: boolean = true) {

    const newMedicationFormGroup = this.fb.group(new PharmacyOrderMedicationForm());

    const newPrescriptionCOdeFormGroup = this.fb.group(new MedicationPrescriptionForm());

    if (isAddPrescription) {
      newMedicationFormGroup.controls.prescription_item.push(newPrescriptionCOdeFormGroup);
    }

    this.rowsData.push(newMedicationFormGroup);
  }

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("medication_name", {}, "ipd"),
        valueFieldPath: ["drug_item_id"],
        fieldId: "drug_item_id",
        width: "20rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("prescription_template", {}, "ipd"),
        valueFieldPath: null,
        fieldId: "prescription_item",
        width: "35rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("dur_days", {}, "ipd"),
        valueFieldPath: ["duration"],
        fieldId: "duration",
        width: "8rem",
        class: "align-baseline"
      },
      {
        columnLabel: this.translocoService.selectTranslate("quantity_dur", {}, "pharmacy"),
        valueFieldPath: ["medication_quantity"],
        fieldId: "medication_quantity",
        width: "8rem",
        class: "align-baseline"
      },
      {
        columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "pharmacy"),
        valueFieldPath: ["price"],
        fieldId: "price",
        width: "10rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("outlet", {}, "pharmacy"),
        valueFieldPath: ["outlet"],
        fieldId: "outlet",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("order_no", {}, "pharmacy"),
        valueFieldPath: ["order_no"],
        fieldId: "order_no",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("order_date_time", {}, "pharmacy"),
        valueFieldPath: ["created_at"],
        fieldId: "created_at",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("order_by", {}, "pharmacy"),
        valueFieldPath: ["created_by"],
        fieldId: "created_by",
        width: "8rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("status", {}, "corpPharmacyCatalog"),
        valueFieldPath: null,
        fieldId: "action",
        width: "100px",
        pinned: "right",
        fixed: true,
        show: true,
      },
    ];
  }


  public valueUpdated(index: number) {
      this.updateClicked.emit(this.rowsData.at(index));
  }

  public onStatusChanges(statusId: string, rowData: any) {
    const changeData = {
      status: statusId,
      row: rowData.getRawValue()
    };
    this.changeStatus.emit(changeData);
  }

  public openRevertToOpenModal(statusId: string, rowData: FormGroup<PharmacyOrderMedicationForm>) {
    const revertToOpenDialog = this.matDialog.open(RevertToOpenComponent, {
      autoFocus: false,
      width: DEFAULT_DIALOG_WIDTH,
      data: { category: IPDPharmacyCategoryEnum.MEDICATION, statusId: statusId, rowData: rowData.getRawValue() }
    });

          revertToOpenDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
            if (res) {
              if(rowData.controls.pharmacy_item_status.value === IPDPharmacyStatusEnum.PASS_TO){
                const pharmacyItemStatus = this.pharmacyItemStatus.find(item => item.value === IPDPharmacyStatusEnum.OPEN);
                const medicationsIds = [rowData.controls.order_item_id.value];
                const payload:any = {
                  status: pharmacyItemStatus?.id ?? 0,
                  medication_ids: medicationsIds,
                  supply_ids: [],
                  outlet_id: this.ipdPharmacyStateService.currentOutlet?.id
                }
                this.onIpdPharmacyChange(payload);
              }else {
                this.onStatusChanges(statusId, rowData)
              }
          }
        })
      }

  private onIpdPharmacyChange(payload: { status: number, medication_ids: number[], supply_ids: number[] }) {
    this.ipdPharmacyWrapperService.pharmacyOrderStatusChange(payload).pipe(this.pickFirstOrUntil()).subscribe({
      next: res => {
        const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
        this.reloadPatientOrder.emit();
        this.utilityService.showSnackBarCloseLabel(successMessage);
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
  }

  public onCancelOrder(statusId: string, rowData: any) {
    const revertToOpenDialog = this.matDialog.open(CancelOrderComponent, {
      autoFocus: false,
      width: DEFAULT_DIALOG_WIDTH,
      data: { category: IPDPharmacyCategoryEnum.MEDICATION, rowData: rowData.getRawValue(), isAll: false }
    });

    revertToOpenDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
      if (res) {
        this.onStatusChanges(statusId, rowData)
      }
    })
  }

  public onReturnCancel(statusId: string, rowData: any) {
    // const cancelReturnToOpenDialog = this.matDialog.open(CancelReturnComponent, {
    //   autoFocus: false,
    //   width: DEFAULT_DIALOG_WIDTH,
    //   data: { category: IPDPharmacyCategoryEnum.MEDICATION, rowData: rowData.getRawValue(), isAll: false }
    // });

    // cancelReturnToOpenDialog.afterClosed().subscribe((res) => {
    //   if (res) {
    //     this.onStatusChanges(statusId, rowData)
    //   }
    // })
  }


  public showAction(actionName: string, status: string): boolean {
    switch (status) {
      case IPDPharmacyStatusEnum.OPEN:
        return actionName === IPDPharmacyActionEnum.VERIFY || actionName === IPDPharmacyActionEnum.CANCEL;
      case IPDPharmacyStatusEnum.VERIFY:
        return ['prepare', 'print_sticker', 'revert_to_open', 'cancel'].includes(actionName);
      case IPDPharmacyStatusEnum.PASS_TO:
        return actionName === IPDPharmacyActionEnum.REVERT_TO_OPEN || actionName === IPDPharmacyActionEnum.CANCEL;
      case IPDPharmacyStatusEnum.PASS_FROM:
        return actionName === IPDPharmacyActionEnum.VERIFY || actionName === IPDPharmacyActionEnum.CANCEL;
      case IPDPharmacyStatusEnum.PREPARE:
        return ['dispense', 'print_sticker', 'cancel'].includes(actionName);
      case IPDPharmacyStatusEnum.DISPENSE:
        return actionName === IPDPharmacyActionEnum.PRINT_STICKER || actionName === IPDPharmacyActionEnum.RETURN_MEDICINES;
      case IPDPharmacyStatusEnum.RETURN:
        return actionName === IPDPharmacyActionEnum.CANCEL_RETURN;
      default:
        return false;
    }
  }

  public getStatus(status: string): Status {
    switch (status) {
      case IPDPharmacyStatusEnum.VERIFY:
        return StatusEnum.cyan;
      case IPDPharmacyStatusEnum.PASS_TO:
        return StatusEnum.purple
      case IPDPharmacyStatusEnum.PREPARE:
        return StatusEnum.danger
      case IPDPharmacyStatusEnum.DISPENSE:
        return StatusEnum.primary
      case IPDPharmacyStatusEnum.CANCELED:
        return StatusEnum.error
      case IPDPharmacyStatusEnum.PASS_FROM:
        return StatusEnum.purple
      case IPDPharmacyStatusEnum.RETURN:
        return StatusEnum.purple
      default:
        return StatusEnum.none;
    }
  }

  public onPharmacyChange(data: AutoCompleteOption<IPatientOrderOutlet>, item: FormGroup<PharmacyOrderMedicationForm>, index: number) {
    const oldOutletName = item.controls.outlet_name.value
    // const returnDialog = this.matDialog.open(PharmacyPassToComponent, {
    //   autoFocus: false,
    //   width: DEFAULT_DIALOG_WIDTH,
    //   data: { category: IPDPharmacyCategoryEnum.MEDICATION, outLetName: data.data.outlet_id, item: item }
    // });
    // returnDialog.afterClosed().subscribe(res => {
    //   if (!res) {
    //     const oldOutletData = this.outletsList.find(outlet => outlet.value === oldOutletName);
    //     this.medicationForm.controls.items.at(index).controls.outlet_id.setValue(oldOutletData?.id)
    //   }else {
    //     this.valueUpdated(index);
    //   }
    // })
  }

  public getShowToolTipOnStatus(status: string): boolean {
    if (status === IPDPharmacyStatusEnum.VERIFY || status === IPDPharmacyStatusEnum.CANCELED || status === IPDPharmacyStatusEnum.RETURN) {
      return true;
    }
    return false;
  }

  public getToolTipText(status: string, rowData: PharmacyOrderMedicationFormModel): string{
      if(status === IPDPharmacyStatusEnum.VERIFY){
        return rowData.updated_at
      }else if (status === IPDPharmacyStatusEnum.CANCELED){
        return rowData.return_reason
      }else if(status === IPDPharmacyStatusEnum.RETURN){
        return rowData.return_reason
      }
      return ''
  }

  public getISPrescriptionTemplate(status: string):boolean{
    if (status === IPDPharmacyStatusEnum.VERIFY || status === IPDPharmacyStatusEnum.OPEN || status === IPDPharmacyStatusEnum.PREPARE || status === IPDPharmacyStatusEnum.PASS_FROM) {
      return false;
    }else {
      return true;
    }
  }


  public onStatusCLicked(status: string , rowData: PharmacyOrderMedicationFormModel){
    if(status === IPDPharmacyStatusEnum.PASS_TO){
      this.openSlipPickUp(rowData);
    }
}

  private openSlipPickUp(rowData: PharmacyOrderMedicationFormModel){
    // this.matDialog.open(PharmacySlipComponent, {
    //   autoFocus: false,
    //   width: MODAL_WIDTH,
    //   data: {category: IPDPharmacyCategoryEnum.MEDICATION , outletId:rowData.outlet_id , outletsList: this.outletsList}
    // });
  }

  getReturnPrice(rowData:PharmacyOrderMedicationFormModel){
      const originalPrice = rowData.medication_item_price;
      const returnPrice = originalPrice * rowData.return_quantity;
      return `-${returnPrice}`;
  }

  getQtyTemplate(rowData:PharmacyOrderMedicationFormModel){
    return `- ${rowData.return_quantity}`;
  }

  public printSticker(rowData:PharmacyOrderMedicationFormModel){
      const dialogRef = this.matDialog.open(PrintStickerComponent, {
        autoFocus: false,
        width: MODAL_WIDTH_SM,
        data: {medicationIds: [rowData.order_item_id]}
      })
  }

  public addMoreMedication(index: number) {
		const newPrescriptionCodeFormGroup = this.fb.group(new MedicationPrescriptionForm());

		this.rowsData.at(index).controls.prescription_item.push(newPrescriptionCodeFormGroup);
	}

  public deletePrescription(index: number, templateIndex: number) {
		if (this.mode === "add") {
			this.rowsData.at(index).controls.prescription_item.removeAt(templateIndex);
		} else {
			const templateId = this.rowsData.at(index).controls.prescription_item.at(templateIndex).controls.item_id.value;
			if (!templateId) {
				this.rowsData.at(index).controls.prescription_item.removeAt(templateIndex);
			} else {
				this.ipdPharmacyWrapperService.deletePrescriptionTemplate(templateId).pipe(this.pickFirstOrUntil()).subscribe((res: any) => {
					this.translocoService.translate("item_deleted_successfully", {}, "ipd");
					this.rowsData.at(index).controls.prescription_item.removeAt(templateIndex);
				});
			}
		}
	}

	public handleAlertClick(event: IPatientOrderCheckHistory, medicationData: PharmacyOrderMedicationFormModel) {
		this.showAlertFlag = true;
		this.currentAlertData = {
			alert: event,
			medicationData
		};
	}

	public getFormVisibility(index: number): boolean {
		const rowValues = this.rowsData.at(index).getRawValue();

		return rowValues.alert_responses?.some(row => row.show_due_form || row.show_had_form || row.show_narcotic_form || row.show_psychotropic_form || row.show_non_formulary) ?? false;
	}

	public openPlacedForms(index: number, rowData: any = {}) {
		const rowValues = this.rowsData.at(index).getRawValue();

		const dueConsent = !!rowValues.alert_responses?.find(row => row.show_due_form) ?? false;
		const psychotropicConsent = !!rowValues.alert_responses?.find(row => row.show_psychotropic_form) ?? false;
		const narcoticConsent = !!rowValues.alert_responses?.find(row => row.show_narcotic_form) ?? false;
		const hadConsent = !!rowValues.alert_responses?.find(row => row.show_had_form) ?? false;
		const nonFormularyConsent = !!rowValues.alert_responses?.find(row => row.show_non_formulary) ?? false;

		if (dueConsent) this.openDueDocument(index);

		if (psychotropicConsent || narcoticConsent) this.openDrugControlType(index);

		if (hadConsent) this.openHadForm(rowData, index);

		if (nonFormularyConsent) this.openNonFormulatoryFormPDF(index, rowData);
	}

	public openDrugControlType(index: number, rowData: any = {}) {
		const validValues = ["Y", "N", true];

		const psychotropic_consent = this.rowsData.at(index).controls.psychotropic_consent.value;
		const narcotic_consent = this.rowsData.at(index).controls.narcotic_consent.value;

		const drugControlDialog = this.matDialog.open(DrugDueDailogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				title: "medication",
				mode: this.mode,
				isBothDrugControlType:
					validValues.includes(psychotropic_consent ?? "A") && validValues.includes(narcotic_consent ?? "A"),
				medicationFormData: this.currentVisitDetails,
				medicationRowData: [this.rowsData.at(index).getRawValue()],
				psychotropicAlert: (this.rowsData.at(index).controls.psychotropic_consent.value as string) !== "A",
				narcoticAlert: (this.rowsData.at(index).controls.narcotic_consent.value as string) !== "A",
				drugConsentTitle: {
					psychotropic: "psychotropic_substance_schedule",
					narcotic: "narcotic_drug_schedule"
				}
			}
		});

		drugControlDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => drugControlDialog.componentInstance.setConsentFormValue());

		drugControlDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				if (!res) return;

				if (res.psychotropicAlert) {
					this.medicationForm.controls.items.at(index).controls.psychotropic_consent.setValue(res.psychConsent);
					if (this.mode == "edit") this.valueUpdated(index);
				}

				if (res.narcoticAlert) {
					this.medicationForm.controls.items.at(index).controls.narcotic_consent.setValue(res.narcConsent);
					if (this.mode == "edit") this.valueUpdated(index);
				}
			});
	}

	public openDueDocument(index: number) {
		const dueDialog = this.matDialog.open(DueFormDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				visitData: this.currentVisitDetails,
				medicationRowData: [this.rowsData.at(index).getRawValue()],
				dueFormGroup: this.rowsData.at(index).controls.due_medication_request.getRawValue(),
				createdDateTime: this.mode == "edit" ? this.rowsData.at(index).controls.created_date.value : null,
				mode: this.mode
			}
		});

		dueDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => dueDialog.componentInstance.initializeForm());

		dueDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				if (res) {
					this.rowsData.at(index).controls.due_medication_request.patchValue(res);
					if (this.mode == "edit") this.valueUpdated(index);
				}
			});
	}

	private openHadForm(data: any, index: number) {
		this.matDialog.open(HadFormComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				drugItemName: data.medication_item_name,
				rowData: [{ ...this.medicationForm.controls.items.at(index).getRawValue() }],
				patientInfo: this.currentVisitDetails
			}
		});
	}

	openNonFormulatoryFormPDF(index: any, rowdata: any) {
		const formRowValue = this.rowsData.at(index).getRawValue();
		const drugDialog = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.getNonFormularityPrint,
				showPrintLang: true,
				filters: {
					patient_id: this.currentVisitDetails?.patientId,
					patient_name: this.currentVisitDetails?.patientFullName,
					prescription_number: "S3-178",
					medical_license_no: this.currentVisitDetails?.doctor.licenseNo,
					total_price: formRowValue.price,
					total_price_name: "Nine Hundred Only",
					order_no: rowdata.order_id,
					item_id: rowdata.medication_item_id
				}
			}
		});
		drugDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => drugDialog.componentInstance.previewSelectedPDF());

		drugDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {});
	}

	public getNonFormularityPrint = (filters: {
		patient_id: number;
		patient_name: string;
		prescription_number: string;
		medical_license_no: string;
		total_price: number;
		total_price_name: string;
		order_no: number;
		item_id: string | [string];
	}) => {
		return this._patientOrderWrapperService.getNonFormularityPrint(filters);
	};
  public openMedicineDialog(rowData:any) {
    const quantity = rowData.prescription_item[0]?.medication_item_quantity;
    
    const dialogRef = this.matDialog.open(ReturnMedicineDialogComponent, {
        data: {
            medicationName: rowData.medication_item_name,
            outletName: rowData.outlet_name,
            quantity: quantity,
            medicationId:rowData.order_item_id
        }
    });
    
  
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {       
				}
			});
	}
}
