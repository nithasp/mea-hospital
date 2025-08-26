import { AfterViewInit, Component, EventEmitter, OnInit, OnDestroy, Input, ViewChild, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BaseComponent } from '@shared/components/base/base.component';
import { PatientOrderForm } from '@shared/models/forms/patient-order.form';
import { IPageableData } from '@shared/models/interfaces/base/IBase';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_WIDTH_MD } from '@shared/constants/utility';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { PreOrderPayload } from '@shared/models/payload/patient-appointment.payload';
import { Subject } from 'rxjs';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { PatientOrderCreateComponent } from 'src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order-create/patient-order-create.component';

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
  public mode: "add" | "edit" = "add";

  constructor(
    public fb: FormBuilder,
    private staffWrapperService: StaffWrapperService,
    private masterDataService: MasterDataService,
    private sharedWrapperService: SharedWrapperService,
    private matDialog: MatDialog,
    private utilityService: UtilityService,
    private patientOrderWrapperService: PatientOrderWrapperService,
  ) {
    super();
  }

  ngOnInit(): void {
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

}
