import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { GuideSlipViewModel } from "@shared/models/view/guid-slip.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { QrCodeComponent } from "@ui/qr-code/qr-code.component";

@Component({
	selector: "app-guide-slip",
	templateUrl: "./guide-slip.component.html",
	styleUrls: ["./guide-slip.component.scss"],
	standalone: true,
	imports: [CommonModule, PersonComponent, QrCodeComponent, CommonDatePipe, TranslocoModule],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class GuideSlipComponent implements OnInit {
	@Input() patientAppointments: GuideSlipViewModel[];
	@Input() activeLanguage = TranslationLanguageEnum.THAI as string;
	@Input() languageControlValue: boolean | null;

	constructor(private translocoService: TranslocoService) {}

	ngOnInit(): void {
		const activeLanguage = this.languageControlValue ? TranslationLanguageEnum.ENGLISH : this.activeLanguage;
		this.translocoService.setActiveLang(activeLanguage);
	}
}
