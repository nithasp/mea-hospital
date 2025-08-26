import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BaseComponent } from '@shared/components/base/base.component';
import { PatientOrderMedicationForm, PatientOrderMedicationFormModel } from '@shared/models/forms/patient-order-medication.form';
import { PatientOrderForm, PatientOrderFormModel } from '@shared/models/forms/patient-order.form';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { PatientOrderViewModel } from '@shared/models/view/patient-order.view';
import { Observable, finalize, merge, of, switchMap } from 'rxjs';
import { PatientOrderSupplyForm } from '@shared/models/forms/patient-order-supply.form';
import { PatientOrderPayload } from '@shared/models/payload/patient-order.payload';
import { IPharmacyPatientOrder } from '@shared/models/interfaces/http/IPharmacyPatientOrder';
import { TranslocoService } from '@jsverse/transloco';
import { MedicationPrescriptionForm, MedicationPrescriptionFormModel } from '@shared/models/forms/patient-order-medication-prescription.form';
import { PrescriptionConditionForm, PrescriptionConditionFormModel } from '@shared/models/forms/corp-pharmacy-item.form';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { DEFAULT_DIALOG_WIDTH, MODAL_WIDTH_SM } from '@shared/constants/utility';
import { MatDialog } from '@angular/material/dialog';
import { ReturnPharmacyComponent } from './return-pharmacy/return-pharmacy.component';
import { PharmacyOrderMedicationViewModel } from '@shared/models/view/pharmacy-order-medication.view';
import { PharmacyOrderMedicationForm, PharmacyOrderMedicationFormModel, PharmacyOrderMedicationOrderForm } from '@shared/models/forms/pharmacy-order-medication.form';
import { IPharmacyOrderMedication } from '@shared/models/interfaces/http/IPharmacyOrderMedication';
import { IPharmacyOrderSupply } from '@shared/models/interfaces/http/IPharmacyOrderSupply';
import { PharmacyOrderSupplyForm, PharmacyOrderSupplyFormModel, PharmacyOrderSupplyOrderForm } from '@shared/models/forms/pharmacy-order-supply.form';
import { PharmacyOrderSupplyViewModel } from '@shared/models/view/Pharmacy-order-supply.view';
import { CancelOrderComponent } from './cancel-order/cancel-order.component';
import { OPDPharmacyCategoryEnum, OPDPharmacyStatusEnum } from '@shared/enums/phamracy-opd.enum';
import { PrintStickerComponent } from './print-sticker/print-sticker.component';
import { PatietnOrderUtilityService } from '@shared/services/local-services/utility/patient-order-utility.service';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { PatientOrderAlertsEnum } from '@shared/enums/patient-order-alerts.enum';
import { getCurrentDateTime } from '@shared/functions';
import { BillingStatusEnum } from '@shared/enums/billing-status.enum';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { PrintModalComponent } from '@shared/components/feature/print-modal/print-modal.component';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';

@Component({
  selector: 'app-incoming-orders',
  templateUrl: './incoming-orders.component.html',
  styleUrls: ['./incoming-orders.component.scss']
})
export class IncomingOrdersComponent extends BaseComponent implements OnInit {


  public statsPlacedPatientOrderForm: FormGroup<PharmacyOrderMedicationOrderForm>;
  public homeMedPlacedPatientOrderForm: FormGroup<PharmacyOrderMedicationOrderForm>;
  public supplyPlacedPatientOrderForm: FormGroup<PharmacyOrderSupplyOrderForm>;
  public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  public placedOrdersList: IPharmacyPatientOrder;
  public isLoading: boolean = false;
  public visitOutletObservable$: Observable<PatientOrderViewModel | NurseStationJavaViewModel | null>;
  public outletId: number;
  public visitUUID: string;
  public patientUUID: string;
  public pharmacyItemStatus: Array<AutoCompleteOption<IEnumData>>;
  public patientOrderMedicationList: IPharmacyOrderMedication[];
  public patientOrderSupplyList: IPharmacyOrderSupply[];
  public pharmacyOpenItem: string[] = [];
  public pharmacyVerifiedItem: string[] = [];
  public pharmacyPreparedItem: string[] = [];
  public pharmacyDispenseItem: string[] = [];
  public allStatus: string[];
	public currentVisitDetails: VisitViewModel | null;
  billingStatus: string | null;

  constructor(
    private fb: FormBuilder,
    private utilityService: UtilityService,
    private opdPharmacyWrapperService: OpdPharmacyWrapperService,
    private translocoService: TranslocoService,
    private opdPharmacyStateService: OPDPharmacyStateService,
    private sharedWrapperService: SharedWrapperService,
    private matDialog: MatDialog,
		private _patietnorderutilityservice: PatietnOrderUtilityService,
		private _patientOrderWrapperService: PatientOrderWrapperService
  ) {
    super()
  }


  ngOnInit(): void {
    this.statusListener()
    this.visitOutletObservable$ = merge(
      this.opdPharmacyStateService._currentOPDVisit$,
      this.opdPharmacyStateService._currentOutletInfo$
    );
    this.statsPlacedPatientOrderForm = this.fb.group(new PharmacyOrderMedicationOrderForm());
    this.homeMedPlacedPatientOrderForm = this.fb.group(new PharmacyOrderMedicationOrderForm());
    this.supplyPlacedPatientOrderForm = this.fb.group(new PharmacyOrderSupplyOrderForm());
    this.getOutlets();
    this.visitOutletListener();
    this.getPharmacyEnum();
		this.visitChangeListener();
  }

  private statusListener(){
    this.opdPharmacyStateService._statusIds.pipe(this.pickUntil()).subscribe((res: any) => {
      if(res.length > 0 && this.outletId && this.visitUUID && this.patientUUID){
        this.getPatientOrder();
      }
    })
  }

  private visitOutletListener() {
    this.visitOutletObservable$.pipe(this.pickUntil()).subscribe((res: any) => {
      if (res) {
        if (res?.visit_id) {
          this.visitUUID = res?.visit_uuid;
          this.patientUUID = res?.patient_uuid;
        }
        if (!res?.visit_id && res?.id) {
          this.outletId = res?.station_id;
        }


        if (this.outletId && this.visitUUID && this.patientUUID) {
          this.getPatientOrder();
        }
      }
    })
  }

	private visitChangeListener() {
		this.opdPharmacyStateService._currentVisitDetails$
			.pipe(this.pickUntil())
			.subscribe(res => {
				this.currentVisitDetails = res;
        this.billingStatus=	this.currentVisitDetails?.billingStatus ? this.currentVisitDetails?.billingStatus: BillingStatusEnum.UNPAID ;
    	})
	}


  public getPatientOrder() {
    this.isLoading = true;
    this.patientOrderMedicationList = [];
    this.patientOrderSupplyList = [];
    this.pharmacyOpenItem = [];
    this.pharmacyVerifiedItem = [];
    this.pharmacyPreparedItem = [];
    this.pharmacyDispenseItem = [];
    this.statsPlacedPatientOrderForm = this.fb.group(new PharmacyOrderMedicationOrderForm());
    this.homeMedPlacedPatientOrderForm = this.fb.group(new PharmacyOrderMedicationOrderForm());
    this.supplyPlacedPatientOrderForm = this.fb.group(new PharmacyOrderSupplyOrderForm());
    const filter = {
      outlet_id: this.outletId,
      visit_uuid: this.visitUUID,
      patient_uuid: this.patientUUID,
      status: [this.opdPharmacyStateService.selectedStatus]
    }

    this.opdPharmacyWrapperService.getPatientOrder(filter).pipe(
      switchMap((res: IPharmacyPatientOrder) => {
        return of(res);
      }),
      finalize(() => {
        this.isLoading = false;
      }),
       this.pickFirstOrUntil()
    ).subscribe({
      next: (res) => {
        this.placedOrdersList = res;
        const statsMedicationViewModal: PharmacyOrderMedicationViewModel[] = [];
        const homeMedMedicationViewModal: PharmacyOrderMedicationViewModel[] = [];
        this.patientOrderMedicationList = res.patient_order_items_medication_list;
        this.patientOrderSupplyList = res.patient_order_items_supply_list;

        res.patient_order_items_medication_list.forEach((item, index) => {
          if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.OPEN) {
            this.pharmacyOpenItem.push(item.pharmacy_status?.name ?? '');
          } else if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.VERIFY) {
            this.pharmacyVerifiedItem.push(item.pharmacy_status?.name ?? '');
          } else if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.PREPARE) {
            this.pharmacyPreparedItem.push(item.pharmacy_status?.name ?? '');
          } else if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.DISPENSE) {
            this.pharmacyDispenseItem.push(item.pharmacy_status?.name ?? '');
          }

          const allAlerts = res.alert_responses[index];

          const duplicateItem = this.patientOrderMedicationList.find((_dupRow, _dupIndex) => _dupRow.drug_item_id.id === item.drug_item_id.id && _dupIndex !== index);

          if(duplicateItem) {
            const duplicateOrderAlert = {
							alert_type: PatientOrderAlertsEnum.DUPLICATE_ORDER,
							notify: true,
							notify_message: "",
							notify_values: {
								item_name: item.drug_item_id.item_name as string,
								drug_family: item.drug_item_id?.drug_family_obj?.drug_family_name,
								order_date: getCurrentDateTime("DD-MM-YYYY"),
								visit_uuid: this.currentVisitDetails?.visitIdUlid as string,
								visit_id: this.currentVisitDetails?.visitId as number
							},
							notify_type: 1,
							order_date: getCurrentDateTime("DD-MM-YYYY")
						}

            allAlerts.alert_list.push(duplicateOrderAlert);
          }

          const sameDrugFamily = this.patientOrderMedicationList.find((_dupRow, _dupIndex) => _dupRow.drug_item_id?.drug_family_obj?.id === item.drug_item_id?.drug_family_obj?.id && _dupIndex !== index);

          if(sameDrugFamily) {
            const sameDrugFamilyAlert = {
							alert_type: PatientOrderAlertsEnum.DRUG_FAMILY,
							notify: true,
							notify_message: `${sameDrugFamily.drug_item_id.item_name} is also classified as an Testing drug framily like ${item.drug_item_id.item_name}. Please avoid ordering medications from the same drug family`,
							notify_type: 1,
							order_date: getCurrentDateTime("DD-MM-YYYY")
						}

            allAlerts.alert_list.push(sameDrugFamilyAlert);
          }

          const formattedAlerts = this._patietnorderutilityservice.formatPatientOrderMedicationAlert(allAlerts, item.drug_item_id);

					const mappedData = PharmacyOrderMedicationViewModel.mapFromHttpModel(item, formattedAlerts);

          if (item?.medication_item_type?.name === 'Stats') {
            statsMedicationViewModal.push(mappedData)
          }
          else {
            homeMedMedicationViewModal.push(mappedData)
          }
        });


        res.patient_order_items_supply_list.forEach(item => {
          if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.OPEN) {
            this.pharmacyOpenItem.push(item.pharmacy_status?.name ?? '');
          } else if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.VERIFY) {
            this.pharmacyVerifiedItem.push(item.pharmacy_status?.name ?? '');
          } else if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.PREPARE) {
            this.pharmacyPreparedItem.push(item.pharmacy_status?.name ?? '');
          } else if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.DISPENSE) {
            this.pharmacyDispenseItem.push(item.pharmacy_status?.name ?? '');
          }
        })

        const supplyViewModal = res.patient_order_items_supply_list.map(item => PharmacyOrderSupplyViewModel.mapFromHttpModel(item));
        this.homeMedPlacedPatientOrderForm = this.setMedicationFormValue(homeMedMedicationViewModal);
        this.statsPlacedPatientOrderForm = this.setMedicationFormValue(statsMedicationViewModal);
        if(supplyViewModal.length > 0){
          this.setSupplyFormaValue(supplyViewModal)
        }

      },
      error: err => {
        // Handle error
        this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    });
  }

  // Helper function to handle pharmacy status
  private handlePharmacyStatus(status: string | undefined) {
    switch (status) {
      case OPDPharmacyStatusEnum.OPEN :
        this.pharmacyOpenItem.push(status ?? '');
        break;
      case OPDPharmacyStatusEnum.VERIFY :
        this.pharmacyVerifiedItem.push(status ?? '');
        break;
      case OPDPharmacyStatusEnum.PREPARE:
        this.pharmacyPreparedItem.push(status ?? '');
        break;
      case OPDPharmacyStatusEnum.DISPENSE:

        this.pharmacyDispenseItem.push(status ?? '');
        break;
      default:
        break;
    }
  }

  private setMedicationFormValue(viewData: PharmacyOrderMedicationViewModel[]) {
   const medicationForm =  this.fb.group(new PharmacyOrderMedicationOrderForm());
    viewData.forEach(row => {
      const newFG = this.fb.group(new PharmacyOrderMedicationForm());
      newFG.patchValue(PharmacyOrderMedicationFormModel.mapFromViewModel(row));
      row.prescription_item.forEach((prescription_item: any) => {
        const newPrescriptionFG = this.fb.group(new MedicationPrescriptionForm());
        newPrescriptionFG.patchValue(MedicationPrescriptionFormModel.mapFromViewModel(prescription_item));
        prescription_item.conditions.forEach((condition: any) => {
          const newConditionItem = this.fb.group(new PrescriptionConditionForm());
          newConditionItem.patchValue(PrescriptionConditionFormModel.mapFromViewModel(condition));
          newPrescriptionFG.controls.conditions.push(newConditionItem);
        });
        newFG.controls.prescription_item.push(newPrescriptionFG);
      });
      medicationForm.controls.items.push(newFG)
    });
    return medicationForm;
  }

  private setSupplyFormaValue(viewData: PharmacyOrderSupplyViewModel[]){
    viewData.forEach(row => {
			const newFG = this.fb.group(new PharmacyOrderSupplyForm());

			newFG.patchValue(PharmacyOrderSupplyFormModel.mapFromViewModel(row));

			this.supplyPlacedPatientOrderForm.controls.items.push(newFG);
		});
  }

  public getOutlets() {
    this.opdPharmacyWrapperService.getOutletAutoCompeleteOptions({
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

  public supplyOrderUpdate(data: FormGroup<PharmacyOrderSupplyForm>) {
    const patientOrderForm = this.fb.group(new PatientOrderForm());
    const newFG = this.fb.group(new PatientOrderSupplyForm());
    newFG.patchValue(data.getRawValue());
    patientOrderForm.controls.supply.controls.items.clear();
    patientOrderForm.controls.supply.controls.items.push(newFG);
    const rawData = patientOrderForm.getRawValue()
    let payload: any = PatientOrderPayload.mapFromFormModel(rawData as PatientOrderFormModel);
    payload = {
      supply: payload.supply
    }
    const orderId = rawData.supply.items[0].order_id;
    if (orderId) {
      this.updatePatientOrder(orderId, payload);
    }


  }

  public medicationOrderUpdate(data: FormGroup<PharmacyOrderMedicationForm>) {
    const patientOrderForm = this.fb.group(new PatientOrderForm());
    const newFG = this.fb.group(new PatientOrderMedicationForm());
    const prescriptionItem = data.controls.prescription_item.getRawValue();
    const medicationData = data.getRawValue();
    newFG.patchValue(medicationData);

    prescriptionItem.forEach((prescription_item: any) => {
      const newPrescriptionFG = this.fb.group(new MedicationPrescriptionForm());
      newPrescriptionFG.patchValue(prescription_item);
      prescription_item.conditions.forEach((conditions: any) => {
        const newConditionsFG = this.fb.group(new PrescriptionConditionForm());
        newConditionsFG.patchValue(conditions);
        newPrescriptionFG.controls.conditions.push(newConditionsFG);
      });
      newFG.controls.prescription_item.push(newPrescriptionFG);
    });

    patientOrderForm.controls.medication.controls.items.clear();
    patientOrderForm.controls.medication.controls.items.push(newFG);
    const rawData = patientOrderForm.getRawValue();
    const orderId = rawData.medication.items[0].order_id;
    let payload: any = PatientOrderPayload.mapFromFormModel(rawData as PatientOrderFormModel);
    payload = {
      medication: payload.medication
    }
    if (orderId)
      this.updatePatientOrder(orderId, payload);

  }


  private updatePatientOrder(orderId: number, payload: PatientOrderPayload) {
    this.opdPharmacyWrapperService
      .updatePatientOrder(orderId, payload)
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: res => {
          const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
          this.utilityService.showSnackBarCloseLabel(successMessage);
          this.getPatientOrder()
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  public onDownloadPlan() { }


  private getPharmacyEnum() {
    this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_PHARMACY_PATIENT_ORDER_ITEM_STATUS }).pipe(this.pickFirstOrUntil())
      .subscribe({
        next: res => {
          this.pharmacyItemStatus = res ?? []
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      })
  }

  public onMedicationOpdPharmacyChange(data: { status: string, row: PatientOrderMedicationFormModel }) {
    if (data.status === OPDPharmacyStatusEnum.RETURN) {
      const returnDialog = this.matDialog.open(ReturnPharmacyComponent, {
        autoFocus: false,
        width: DEFAULT_DIALOG_WIDTH,
        data: { category: OPDPharmacyCategoryEnum.MEDICATION, data: data.row }
      });

      returnDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
        if (res) {
          this.onPharmacyItemReturn(res);
        }
      })
    }
    else {
      const pharmacyItemStatus = this.pharmacyItemStatus.find(item => item.value === data.status);
      const medicationsIds = [data.row.order_item_id];
      const payload = {
        status: pharmacyItemStatus?.id ?? 0,
        medication_ids: medicationsIds,
        supply_ids: []
      }
      this.onOpdPharmacyChange(payload);
    }
  }


  public onSupplyOpdPharmacyChange(data: { status: string, row: PharmacyOrderSupplyFormModel }) {
    if (data.status === OPDPharmacyStatusEnum.RETURN) {
      const returnDialog = this.matDialog.open(ReturnPharmacyComponent, {
        autoFocus: false,
        width: DEFAULT_DIALOG_WIDTH,
        data: { category: OPDPharmacyCategoryEnum.SUPPLY, data: data.row }
      });
      returnDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
        if (res) {
          this.onPharmacyItemReturn(res);
        }
      })
    } else {
      const pharmacyItemStatus = this.pharmacyItemStatus.find(item => item.value === data.status);
      const supplyIds = [data.row.order_item_id];
      const payload = {
        status: pharmacyItemStatus?.id ?? 0,
        medication_ids: [],
        supply_ids: supplyIds
      }
      this.onOpdPharmacyChange(payload)
    }
  }

  private onPharmacyItemReturn(payload: { id: number, type: string, return_message: string, total_quantity: number, return_quantity: number }) {
    this.opdPharmacyWrapperService.pharmacyItemReturn(payload).pipe(this.pickFirstOrUntil()).subscribe({
      next: res => {
        const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
        this.getPatientOrder();
        this.utilityService.showSnackBarCloseLabel(successMessage);
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
  }

  private onOpdPharmacyChange(payload: { status: number, medication_ids: number[], supply_ids: number[] }) {
    this.opdPharmacyWrapperService.pharmacyOrderStatusChange(payload).pipe(this.pickFirstOrUntil()).subscribe({
      next: res => {
        const successMessage = this.translocoService.translate("item_updated_successfully", {}, "pharmacy");
        this.getPatientOrder();
        this.utilityService.showSnackBarCloseLabel(successMessage);
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
  }

  public changeAllPharmacyItemStatus(actionName: string, currentStatus: string) {
    const pharmacyItemStatus = this.pharmacyItemStatus.find(item => item.value === actionName);
    const supplyIds: number[] = []
    this.patientOrderSupplyList.forEach(supplyItem => {
      if (supplyItem.pharmacy_status?.name === currentStatus) {
        supplyIds.push(supplyItem.order_item_id);
      }
    })
    const medicationsIds: number[] = [];
    this.patientOrderMedicationList.forEach(medicationItem => {
      if (medicationItem.pharmacy_status?.name === currentStatus) {
        medicationsIds.push(medicationItem.order_item_id);
      }
    })
    const payload = {
      status: pharmacyItemStatus?.id ?? 0,
      medication_ids: medicationsIds,
      supply_ids: supplyIds
    }
    this.onOpdPharmacyChange(payload);
  }

  public cancelAllPharmacyItem() {
    const data:any = [];
      this.patientOrderMedicationList.forEach(medicationItem => {
      if (medicationItem.pharmacy_status?.name === OPDPharmacyStatusEnum.OPEN) {
        data.push(medicationItem);
      }
      if (medicationItem.pharmacy_status?.name === OPDPharmacyStatusEnum.VERIFY) {
        data.push(medicationItem);
      }
      if (medicationItem.pharmacy_status?.name === OPDPharmacyStatusEnum.PREPARE) {
        data.push(medicationItem);
      }
      if (medicationItem.pharmacy_status?.name === OPDPharmacyStatusEnum.PASS_FROM) {
        data.push(medicationItem);
      }
    })

     this.patientOrderSupplyList.forEach(supplyItem => {

      if (supplyItem.pharmacy_status?.name === OPDPharmacyStatusEnum.OPEN) {
        data.push(supplyItem);
      }
      if (supplyItem.pharmacy_status?.name === OPDPharmacyStatusEnum.VERIFY) {
        data.push(supplyItem);
      }
      if (supplyItem.pharmacy_status?.name === OPDPharmacyStatusEnum.PREPARE) {
        data.push(supplyItem);
      }
      if (supplyItem.pharmacy_status?.name === OPDPharmacyStatusEnum.PASS_FROM) {
        data.push(supplyItem);
      }
    })
    const cancelOrderDialog = this.matDialog.open(CancelOrderComponent, {
      autoFocus: false,
      width: DEFAULT_DIALOG_WIDTH,
      data: { category: 'Medication and Supply', rowData: data  , isAll: true}
    });

    cancelOrderDialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
      if (res) {
        this.getPatientOrder();
      }
    })
  }

   openStickerPrintModal() {
		const medicationIds:number[] = []
		this.patientOrderMedicationList.forEach(item => {
			if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.DISPENSE || item.pharmacy_status?.name === OPDPharmacyStatusEnum.VERIFY || item.pharmacy_status?.name === OPDPharmacyStatusEnum.PREPARE) {
				medicationIds.push(item.order_item_id);
			}
		});

		const supplyIds:number[] = []
		this.patientOrderSupplyList.forEach(item => {
			if (item.pharmacy_status?.name === OPDPharmacyStatusEnum.DISPENSE || item.pharmacy_status?.name === OPDPharmacyStatusEnum.VERIFY || item.pharmacy_status?.name === OPDPharmacyStatusEnum.PREPARE) {
				supplyIds.push(item.order_item_id);
			}
		});

    const dialogRef = this.matDialog.open(PrintStickerComponent, {
      autoFocus: false,
      width: MODAL_WIDTH_SM,
      data: {supplyIds: supplyIds , medicationIds:medicationIds}
    })
	}

	printMedicationSummary() {
		if(!this.currentVisitDetails?.visitIdUlid) return;

		this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.getMedicationPrint,
				showPrintLang: true,
				filters: {
					visit_id: this.currentVisitDetails.visitIdUlid,
				}
			}
		});
	}

	public getMedicationPrint = (filters: { visit_id: string; th_lang: boolean; }) => {
		return this._patientOrderWrapperService.getMedicationPrint(filters);
	};
}
