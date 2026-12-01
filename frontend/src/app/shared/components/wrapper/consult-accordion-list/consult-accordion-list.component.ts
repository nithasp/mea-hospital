import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ConsultSameVisitForm } from "@shared/models/forms/consult-same-visit.form";
import { ConsultTransferTypeForm } from "@shared/models/forms/consult-transfer-type.form";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { IconComponent } from "@ui/icon/icon.component";

import { UpdateAtInfoV2Component } from "../update-at-info-v2/update-at-info-v2.component";
import { ActivatedRoute, Router } from "@angular/router";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { FormatDateTimePipe } from "../../../pipes/format-date-time.pipe";

@Component({
	selector: "app-consult-accordion-list",
	standalone: true,
	templateUrl: "./consult-accordion-list.component.html",
	styleUrls: ["./consult-accordion-list.component.scss"],
	imports: [
    CommonModule,
    IsEmptyPipe,
    AccordionModule,
    ButtonComponent,
    IconComponent,
    ChipSetComponent,
    InputTextareaComponent,
    UpdateAtInfoV2Component,
    TranslocoModule,
    FormatDateTimePipe
],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ConsultAccordionListComponent extends BaseComponent implements OnInit {
	@Input() consultType: string;
	@Input() consultFormData: FormGroup<ConsultSameVisitForm> | FormGroup<ConsultTransferTypeForm>;
	@Input() primaryDoctorId: string = "";
	@Input() updatedInfo: any;

	@Output() editClicked = new EventEmitter<void>();
	@Output() deleteClick = new EventEmitter<void>();
	@Output() blurDoctorNote = new EventEmitter<void>();

	private formService;
	public isViewOnly: boolean = false;
	public isDoctorView: boolean = false;
  public currentVisitDetails: VisitViewModel | null;
currentUserDetails: AppUserViewModel = {} as AppUserViewModel;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private activeRoute: ActivatedRoute,
    private router: Router,
    private _OPDRequestStateService: OPDRequestStateService,
    private _authService: AuthenticationService
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
    this.currentVisitDetails = this._OPDRequestStateService.currentOPDVisit;
		this.formService.setInitialFormValue(this.consultFormData.getRawValue());
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];

    this.isDoctorView = this.router.url.includes("doctor-opd");
        this.currentUserDetails=this._authService.currentUser

	}

  get isSecondaryDoctor(): boolean {
    return this.currentUserDetails.staffIdUlid === this.consultForm.value.secondary_doctor_uuid;
  }

  get isPrimaryDoctor(): boolean {
    return this.consultForm.value.primary_doctor_uuid ===this.currentUserDetails.staffIdUlid
    ;
  }

  get consultForm(): FormGroup<ConsultSameVisitForm> {
    return this.consultFormData as FormGroup<ConsultSameVisitForm>;
  }

	isTransferTypeForm(
		form: FormGroup<ConsultSameVisitForm> | FormGroup<ConsultTransferTypeForm>
	): form is FormGroup<ConsultTransferTypeForm> {
		return (form as FormGroup<ConsultTransferTypeForm>).controls.institution_name !== undefined;
	}

	public statusForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "cyan",
			Urgent: "yellow",
			Emergency: "error"
		})
	);

	public iconForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "priority-normal",
			Urgent: "priority-emergency",
			Emergency: "priority-emergency"
		})
	);

	editConsult() {
		this.editClicked.emit();
	}

	deleteConsult() {
		this.deleteClick.emit();
	}

	blurDoctorNoteField() {
		const isFormValueNoDiff = this.formService.justCompareValues(this.consultFormData.getRawValue());
		if (this.consultFormData.controls.id.value && !isFormValueNoDiff) {
			this.blurDoctorNote.emit();
		}
	}

	get requestingInfo() {
		return this.updatedInfo;
	}
}
