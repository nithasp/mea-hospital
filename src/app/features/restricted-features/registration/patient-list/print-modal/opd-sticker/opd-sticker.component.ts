import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { GuideSlipViewModel } from "@shared/models/view/guid-slip.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BarcodeComponent } from "@ui/barcode/barcode.component";
import { QrCodeComponent } from "@ui/qr-code/qr-code.component";
@Component({
	selector: "app-opd-sticker",
	templateUrl: "./opd-sticker.component.html",
	styleUrls: ["./opd-sticker.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		PersonComponent,
		QrCodeComponent,
		CommonDatePipe,
		TranslocoModule,
		IsEmptyPipe,
		BarcodeComponent,
		AgeInfoComponent
	]
})
export class OpdStickerComponent implements OnInit {
	@Input() patientAppointments: GuideSlipViewModel[] = [];
	@Input() languageControlValue: boolean | null;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	constructor(private translocoService: TranslocoService) {}
	ngOnInit(): void {
		this.languageControlValue
			? this.translocoService.setActiveLang(TranslationLanguageEnum.ENGLISH as string)
			: this.translocoService.setActiveLang(TranslationLanguageEnum.THAI as string);
	}
}