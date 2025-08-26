import { BehaviorSubject, finalize } from "rxjs";

import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges
} from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { PatientManagementConsultsForm } from "@shared/models/forms/paitent-management-consults";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { consultStatusEnum } from "../consultation-list/consultation-list.component";
import { OffServiceDialogComponent } from "../off-service-dialog/off-service-dialog.component";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { NgModule } from '@angular/core';
import { PatientManagementConsultsPayload } from "@shared/models/payload/paitent-management-consults.payload";
import { ConsultationService } from "../consultation.service";
import { TranslocoService } from "@jsverse/transloco";

@Component({
	selector: "app-consultation-view",
	templateUrl: "./consultation-view.component.html",
	styleUrls: ["./consultation-view.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConsultationViewComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() addmissionData: any;
	@Input() consultData: any;
	@Input() data: any;
  @Input() consultsManagementFormGroup:any;

	@Output() noteUpdated = new EventEmitter<any>();
	@Output() statusUpdated = new EventEmitter<void>();
  @Output() doctorUpdated: EventEmitter<any> = new EventEmitter<any>();
	public statusEnum: consultStatusEnum;
	public consultationStatus: AutoCompleteOption<any>[] = [];
	public consultsManagementViewFormGroup: FormGroup<PatientManagementConsultsForm>;
	public isUpdatingConsult: boolean = false;

	public isEditConsult: boolean = false;
  public doctor_uuid: FormControl<any>;
  public  selectedDoctor: string | null = null; 
  public isUpdating: boolean =false;

	constructor(
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		private patientManagementWrapperService: PatientManagementWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef,
    private opdWrapperService: OpdWrapperService,
    private consultationService: ConsultationService,
		private translocoService: TranslocoService,
	) {
		super();
    this.doctor_uuid = this.fb.control(null)
	}

	private getEnumData(): void {
		const consultationStatusList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULTATION_STATUS };
		this.sharedWrapperService.getEnumType(consultationStatusList).pipe(this.pickFirstOrUntil()).subscribe(response => {
			this.consultationStatus = response;
			this.cdr.markForCheck();
		});
	}

	private consultStatusSubject = new BehaviorSubject<consultStatusEnum | null>(null);

	ngOnInit(): void {
		this.getEnumData();

		this.consultsManagementViewFormGroup = this.fb.group<PatientManagementConsultsForm>(
			new PatientManagementConsultsForm()
		);

		if (this.consultData && this.consultData.primary_consult_note) {
			this.consultsManagementViewFormGroup.patchValue({
				primary_consult_note: this.consultData.primary_consult_note?.doctor_note || "",
				other_consult_note: this.consultData.other_consult_note?.doctor_note || ""
			});
			this.cdr.detectChanges();
		}

		this.consultStatusSubject.pipe(this.pickUntil()).subscribe(status => {
			if (status) {
				this.consultData.status.name = status;
				this.cdr.markForCheck();
			}
		});

		this.consultsManagementViewFormGroup.controls.other_consult_note.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			this.consultsManagementViewFormGroup.patchValue({ other_consult_note: value as string });
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		this.consultsManagementViewFormGroup = this.fb.group<PatientManagementConsultsForm>(
			new PatientManagementConsultsForm()
		);
		if (changes["consultData"] && this.consultsManagementViewFormGroup) {
			this.consultsManagementViewFormGroup.patchValue({
				primary_consult_note: this.consultData?.primary_consult_note?.doctor_note || "",
				other_consult_note: this.consultData?.other_consult_note?.doctor_note || ""
			});
		}
		this.cdr.markForCheck();
	}

	isRequested(): boolean {
		return this.consultData?.status?.name === consultStatusEnum.REQUESTED;
	}

	isOnService(): boolean {
		return this.consultData?.status?.name === consultStatusEnum.ON_SERVICE;
	}

	isOffService(): boolean {
		return this.consultData?.status?.name === consultStatusEnum.OFF_SERVICE;
	}

  isDoctorName(): boolean {
    const doctorName = this.consultData.doctor_name;
    const isValidDoctorName = doctorName && doctorName.trim() !== '';
  
    return isValidDoctorName;
  }
    
  

	updateConsultationStatus() {
		if (this.isOnService()) {
			this.matDialog
				.open(OffServiceDialogComponent, {})
				.afterClosed()
        .pipe(this.pickFirstOrUntil())
				.subscribe({
					next:result => {
						this.updateConsultation(consultStatusEnum.OFF_SERVICE);
					},
					error:error => this.utilityService.displayErrorSnackbarWithMessage(error?.error?.data)
    });
		} else if (this.isRequested()) {
			this.updateConsultation(consultStatusEnum.ON_SERVICE);
		}
	}

	updateConsultation(consultStatus: consultStatusEnum) {
		this.isUpdatingConsult = true;
		this.patientManagementWrapperService
			.updateConsultStatus({
				id: this.consultData.patient_admission_ids,
				consultation_status: this.consultationStatus.find(item => item.value === consultStatus)?.id
			})
			.pipe(
				finalize(() => {
					this.isUpdatingConsult = false;
					this.consultStatusSubject.next(consultStatus);
					this.statusUpdated.emit();
					this.cdr.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					if (this.consultData.status.name === consultStatusEnum.REQUESTED) {
						this.consultData.status.name = consultStatusEnum.ON_SERVICE;
						this.isEditConsult = true;
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			});
	}

	emitNoteChanges() {
		const currentNote = this.consultsManagementViewFormGroup.controls.other_consult_note.value;
		this.noteUpdated.emit({ other_consult_note: currentNote });
		this.cdr.markForCheck();
	}
  public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.searches = { ...pageConfig.q.searches };
    pageConfig.q.filters = { status: true };
    
    if (this.consultData.department_uuid) {
      pageConfig.q.filters.department = this.consultData.department_uuid;
    }
    
    return this.opdWrapperService.getAllDoctorListForAutocomplete(this.consultData.department_uuid, pageConfig).pipe();
  };
  doctorsSelectionChanges(data: any) {
    this.selectedDoctor= data.id
    this.consultsManagementFormGroup.controls.doctor_uuid.setValue(data.id)
    this.consultsManagementFormGroup.controls.doctor_name.setValue(data.value)

  
}
onUpdateConsult() {
  if (this.consultsManagementFormGroup.invalid) {
    this.consultsManagementFormGroup.markAllAsTouched();
    return;
  }
  this.isUpdating = true;
  const payload = PatientManagementConsultsPayload.mapFromFormModel(
    this.consultsManagementFormGroup.getRawValue() as any
  );

  const consultsIds = this.consultsManagementFormGroup.controls.patient_admission_ids.value;
  if (consultsIds) {
    this.patientManagementWrapperService
      .updateConsults(payload, consultsIds)
      .pipe(
        this.pickUntil(),
        finalize(() => {
          this.isUpdating = false;
          this.cdr.detectChanges();
        }))
      .subscribe({
        next: res => {
          const message = this.translocoService.translate("Consultation has been update successfully", {}, "ipd");
          this.utilityService.showSnackBarCloseLabel(message, "success");
          this.consultationService.refreshConsultations();
        },
        error: err => {
          console.error("Error saving consultation", err);
          const errorMessage = this.translocoService.translate(
            "Failed to update the consultation. Please try again.",
            {},
            "ipd"
          );
          this.utilityService.showSnackBarCloseLabel(err.error?.data ?? errorMessage, "error");
        }
      });
  }
}

}
