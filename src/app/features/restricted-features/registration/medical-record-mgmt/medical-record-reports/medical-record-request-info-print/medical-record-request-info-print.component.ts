import { finalize } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { MedicalRecordDocStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import { getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { getCurrentInstitution } from "@shared/functions/utility.functions";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { AgeInfoComponent } from "../../../../../../shared/components/wrapper/age-info/age-info.component";
import { CommonDatePipe } from "../../../../../../shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "../../../../../../shared/pipes/is-empty.pipe";

@Component({
	standalone: true,
	selector: "app-medical-record-request-info-print",
	templateUrl: "./medical-record-request-info-print.component.html",
	styleUrls: ["./medical-record-request-info-print.component.scss"],
	imports: [
		CommonModule,
		PersonComponent,
		AgeInfoComponent,
		CommonDatePipe,
		IsEmptyPipe,
		TranslocoModule,
		AddressTranslationPipe
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class MedicalRecordRequestInfoPrintComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() data: MedicalRecordViewModel | null = {} as MedicalRecordViewModel;
	medicalRecordInfos: MedicalRecordViewModel[];
	currentUser: AppUserViewModel = {} as AppUserViewModel;
	currentDateTime = getCurrentLocalDateTime();
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	medicalRecordDocStattusEnum = MedicalRecordDocStatusEnum;
	isLoading: boolean = false;
	currentInstitution: AutoCompleteOption<IClinic>;
	constructor(
		private authService: AuthenticationService,
		private companyWrapperService: CompanyWrapperService,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["data"] && changes["data"].currentValue) {
			this.data = changes["data"].currentValue;
		}
	}

	ngOnInit() {
		this.getCurrentUser();
		this.getPatientInstitution();
	}

	getCurrentUser() {
		this.authService.currentUser$.subscribe({
			next: response => {
				this.currentUser = response;
			}
		});
	}

	getPatientInstitution() {
		this.isLoading = true;
		this.companyWrapperService
			.getAllInstitutionForAutoComplete()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this.cdr.detectChanges();
				})
			)
			.subscribe({
				next: res => {
					if (res?.length) {
						this.currentInstitution = res.find(
							institution => institution.id === getCurrentInstitution()
						) as AutoCompleteOption<IClinic>;
					}
				}
			});
	}
}
