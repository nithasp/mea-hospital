import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-certificate-form-wrapper",
	templateUrl: "./certificate-form-wrapper.component.html",
	styleUrls: ["./certificate-form-wrapper.component.scss"],
	providers: [TranslocoService, { provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class CertificateFormWrapperComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() setLang: string | null;

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit() {
		this.setCurrentLanguage();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["setLang"] && !!changes["setLang"].currentValue) {
			this.setCurrentLanguage();
		}
	}

	setCurrentLanguage() {
		this.translocoService.setActiveLang((this.setLang as string).toLowerCase());
	}
}
