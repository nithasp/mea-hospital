import { ChangeDetectionStrategy, Component, Input, OnInit } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { AddressViewModel } from "@shared/models/view/address.view";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { Person } from "@shared/models/view/person.view";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { map, Observable, of } from "rxjs";

@Component({
	selector: "app-patient-info",
	templateUrl: "./patient-info.component.html",
	styleUrls: ["./patient-info.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientInfoComponent extends BaseComponent implements OnInit {
	@Input() dischargeDate: string | null | undefined;

	protected patientData$: Observable<PatientData> = of({
		...(this._ipdRequestStateService.currentIPDAdmission as any),
		personDetail: this._ipdRequestStateService.patientDetail,
		gender: this._ipdRequestStateService.patientDetail?.gender,
		dob: this._ipdRequestStateService.patientDetail?.dob,
		address:
			this._ipdRequestStateService.patientDetail?.address?.find(element => element.isPrimaryAddress) ??
			((this._ipdRequestStateService.patientDetail?.address ?? []).length
				? this._ipdRequestStateService.patientDetail?.address[0]
				: undefined),
		occupation: this._ipdRequestStateService.patientDetail?.occupation,
		citizenId: this._ipdRequestStateService.patientDetail?.citizenId,
		passport: this._ipdRequestStateService.patientDetail?.passport,
		isConcealPatient: this._ipdRequestStateService.patientDetail?.isConcealPatient
	});
	protected activeLanguage$: Observable<TranslationLanguageEnum> = this._translocoService.langChanges$.pipe(
		this.pickUntil(),
		map(res => res as TranslationLanguageEnum)
	);

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	constructor(private _ipdRequestStateService: IPDRequestStateService, private _translocoService: TranslocoService) {
		super();
	}

	ngOnInit() {}
}

type PatientData = IPDDoctorPatientListViewModel & {
	personDetail: Person;
	gender: string | undefined;
	dob: string | undefined;
	address: AddressViewModel | undefined;
	occupation: string | undefined;
	citizenId: string | undefined;
	passport: string | undefined;
	isConcealPatient: boolean | undefined;
};
