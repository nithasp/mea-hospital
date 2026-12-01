import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { OpdCertificateFormEnum } from "@shared/enums/opd-certificate-forms-type.enum";
import { LanguageEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import {
	InsuranceFormModel,
	MedCertMeaFormModel,
	MedCertMotherAndChildFormModel,
	ReferralFormModel,
	ReimbursementFormModel
} from "@shared/models/forms/opd-certificate-and-form.form";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-certificate-print-option-dialog",
	templateUrl: "./certificate-print-option-dialog.component.html",
	styleUrls: ["./certificate-print-option-dialog.component.scss"],
	providers: [TranslocoService, { provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class CertificatePrintOptionDialogComponent extends BaseComponent implements OnInit {
	navigationMenu: IMainMenu[] = [
		{
			label: "Medical Certificate Mother & Child",
			link: "",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: "MEA",
			link: "",
			key: "",
			hasSubMenu: false,
			subMenus: []
		}
	];

	languageOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "English",
			data: true
		},
		{
			id: 2,
			value: "Thai",
			data: false
		}
	];

	currentSelectedLang: string;
	currentPatientVisit: VisitViewModel;
	opdCertificateFormEnum = OpdCertificateFormEnum;

	constructor(
    private opdRequestStateService: OPDRequestStateService,
		private translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isMultiple: string;
			certFormType: string;
			certFormData: any;
			selectedLang: string;
		}
	) {
		super();
	}

	ngOnInit() {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res) {
        this.currentPatientVisit = res;
      }
    });
		this.currentSelectedLang =
			this.data.selectedLang.toLowerCase() === TranslationLanguageEnum.ENGLISH
				? LanguageEnum.ENGLISH
				: LanguageEnum.THAI;
		this.initCertFormData();
		this.setDefaultLang();
	}

	initCertFormData() {
		this.data.certFormData = this.getFormValueModel(this.data.certFormType, this.data.certFormData);
	}

	getFormValueModel(formType: string, formData: any) {
		switch (formType) {
			case OpdCertificateFormEnum.MEDICAL_CERT_MEA:
				return formData as MedCertMotherAndChildFormModel;
			case OpdCertificateFormEnum.MEDICAL_CERT_MOTHER_CHILD:
				return formData as MedCertMotherAndChildFormModel;
			case OpdCertificateFormEnum.INSURANCE:
				return formData as InsuranceFormModel;
			case OpdCertificateFormEnum.REFERRAL:
				return formData as ReferralFormModel;
			case OpdCertificateFormEnum.REIMBURSEMENT:
				return formData as ReimbursementFormModel;
			default:
				return null;
		}
	}

	printCertificateAndForm() {
		const content: any = window.document?.getElementById("selected-cert-and-form")?.outerHTML;
		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(content);
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}

	setDefaultLang() {
		this.translocoService.setActiveLang(
			this.data.selectedLang.toLowerCase() === TranslationLanguageEnum.ENGLISH ? "en" : "th"
		);
	}

	onEnglishLangSelected() {
		this.translocoService.setActiveLang("en");
		this.currentSelectedLang = LanguageEnum.ENGLISH;
	}

	onThaiLangSelected() {
		this.translocoService.setActiveLang("th");
		this.currentSelectedLang = LanguageEnum.THAI;
	}
}
