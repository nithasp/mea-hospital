import { AfterViewInit, Component, EventEmitter, OnInit, OnDestroy, Input, ViewChild, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BaseComponent } from '@shared/components/base/base.component';
import { PatientOrderForm } from '@shared/models/forms/patient-order.form';
import { IPageableData } from '@shared/models/interfaces/base/IBase';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { merge, Subject } from 'rxjs';
import { PatientOrderCreateComponent } from '../../patient-order/patient-order-create/patient-order-create.component';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { ActivatedRoute, Router } from '@angular/router';
import { IRadio } from '@ui/controls/input-radio/input-radio.interfaces';
import { AppointmentManagementPatientAppointmentForm } from '@shared/models/forms/appointment-management-patient-appointment.form';
import { TelemedShippingTypeEnum } from '@shared/enums/telemed-shipping-type.enum';
import { PatientAppointmentForm } from '@shared/models/forms/patient-appointment.form';

@Component({
  selector: 'app-appointment-preorder',
  templateUrl: './appointment-preorder.component.html',
  styleUrls: ['./appointment-preorder.component.scss']
})
export class AppointmentPreorderComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("patientOrderCreateComp") patientOrderCreateComp: PatientOrderCreateComponent;

  @Input() patientOrderForm: FormGroup<PatientOrderForm>;
  @Input() formState$: Subject<{ isReset?: boolean, isUpdate?: boolean }>;
  @Input() resetPreOrderValue: { formReset: boolean };
  @Input() showShippingOption: boolean = false;
  @Input() shippingOption: IMasterData[] = [];
  @Input() shippingOptionType: IRadio[] = [];
  @Input() showPrimaryAddressControl: boolean = true;
  @Input()  patientPrimaryAddress: string | null;
	@Input() patientAppointmentForm: FormGroup<PatientAppointmentForm>;

  public visitDetail: VisitViewModel;
  public severityList: IChipSet[] = [];
  public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  public masterTypes: IPageableData<IMasterData>;
  public staffTypes: IMasterData | undefined;
  public reOrderList: any;
  public blockOrderMedication: boolean;
  public medicationOrderConfirmationList: string[] = [];
  public selectedCatalogs: IChipSet[] = [];
  public catalogChips: IChipSet[];
  public placedOrdersList: any[] = [];
  public resetPreOrderForm: boolean = false;
  private currentRoute: string;
  public mode: "add" | "edit" = "add";
  public postalServiceOption: IRadio[] = [
    {
      value: "primary_address"
    },
    {
      value: "secondary_address"
    }
  ];
  public isPrimaryAddressDisabled: boolean = true;
  public isSecondaryAddressDisabled: boolean = true;
  public telemedShippingTypeEnum = TelemedShippingTypeEnum;
  public isPostalServiceAddressDisabled: boolean = true;
  public visitOrderType: "IPD" | "OPD";

  constructor(
    public fb: FormBuilder,
    private staffWrapperService: StaffWrapperService,
    private masterDataService: MasterDataService,
    private sharedWrapperService: SharedWrapperService,
    private utilityService: UtilityService,
    private patientOrderWrapperService: PatientOrderWrapperService,
    private opdRequestStateService: OPDRequestStateService,
    private ipdRequestStateService: IPDRequestStateService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {
    super();
  }

  ngOnInit(): void {
    this.currentRoute = this.router.routerState.snapshot.url;
    if (this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd") || this.currentRoute.includes("operation")) {
			this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.visitDetail = res;
				}
			})
      this.visitOrderType = "OPD";
		}
		else if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this.ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.visitDetail = res;
				}
			})
      this.visitOrderType = "IPD";
		}

    if (this.activatedRoute.snapshot.data["source_module"] === "lab-appointment") {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.visitDetail = res;
					}
				});
        this.visitOrderType = "OPD";
		}

    this.getSeverityList();
    this.getOutlets();
    this.getMasterTypes();
    this.getStaffTypes();
    this.catalogChips = [
			{ id: "medication", value: "Medication", iconPrefix: "capsule-pill" },
			{ id: "radiology", value: "Radiology", iconPrefix: "x-ray-symbol" },
			{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" },
			{ id: "procedure_service", value: "Procedure & Service", iconPrefix: "injection" },
			{ id: "supply", value: "Supply", iconPrefix: "supply" },
		];
    this.formState$.pipe(this.pickUntil()).subscribe((res)=> {
      if(res.isUpdate) {
        this.setSelectedCatalogs();
      };
    })
    if(this.showPrimaryAddressControl){
      this.isPrimaryAddressDisabled = false;
    }else {
      this.isSecondaryAddressDisabled = false;
    }
  }

  ngAfterViewInit(): void {
    this.initializeForm();

  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['resetPreOrderValue']?.previousValue !== changes['resetPreOrderValue']?.currentValue) {
      this.resetPreOrderForm = this.resetPreOrderValue.formReset;
    }

    setTimeout(() => {
      this.resetPreOrderForm= false;
    }, 500);
  }

  private initializeForm() {}

  public blockingOrder(eventData: boolean) {
		this.blockOrderMedication = eventData;
	}

  public medicationOrderConfirmation(testList:string[]){
      this.medicationOrderConfirmationList = [...testList]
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
    this.patientOrderWrapperService.getOutletAutoCompeleteOptions({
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
      });
    }
  }

  public onPostalServiceChange(selectedType: string) {
    if (selectedType === 'primary_address') {
      this.isPrimaryAddressDisabled = false;
      this.isSecondaryAddressDisabled = true;
 
      this.patientAppointmentForm.controls.telemedShippingAddress.setValidators([]);
      this.patientAppointmentForm.controls.telemedShippingAddress.updateValueAndValidity();
      this.patientAppointmentForm.controls.telemedShippingAddress.reset();
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.setValue(this.patientPrimaryAddress);
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.setValidators([Validators.required]);
    } else if (selectedType === 'secondary_address') {
      this.isPrimaryAddressDisabled = true;
      this.isSecondaryAddressDisabled = false;
      this.patientAppointmentForm.controls.telemedShippingAddress.setValidators([Validators.required]);
      this.patientAppointmentForm.controls.telemedShippingAddress.updateValueAndValidity();
    }
	}

  public onShippingOptionChange(selectedType: number) {
    const selectedShippingOptionType = this.shippingOption.find(type => type.idInt === selectedType);
    if (selectedShippingOptionType) {
      this.patientAppointmentForm.controls.telemedShippingTypeValue.patchValue(selectedShippingOptionType.label);
    }
    if (this.patientAppointmentForm.controls.telemedShippingTypeValue.value === TelemedShippingTypeEnum.POSTAL_SERVICE) {
      this.patientAppointmentForm.controls.telemedShippingOutlet.reset();
      this.patientAppointmentForm.controls.postalServiceType.setValue('primary_address');
      this.isPrimaryAddressDisabled = false;
      this.isSecondaryAddressDisabled = true;
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.setValue(this.patientPrimaryAddress);
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.setValidators([Validators.required]);

      if (!this.showPrimaryAddressControl) {
        this.patientAppointmentForm.controls.telemedShippingAddress.setValidators([Validators.required]);
        this.patientAppointmentForm.controls.telemedShippingAddress.updateValueAndValidity();
      }
    } else if (this.patientAppointmentForm.controls.telemedShippingTypeValue.value === TelemedShippingTypeEnum.PICKUP) {
      this.patientAppointmentForm.controls.postalServiceType.reset();
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.reset();
      this.patientAppointmentForm.controls.telemedShippingAddress.reset();
      this.patientAppointmentForm.controls.telemedShippingAddress.setValidators([]);
      this.patientAppointmentForm.controls.telemedShippingAddress.updateValueAndValidity();
    }
	}
}
