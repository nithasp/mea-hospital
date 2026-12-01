import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { CertificateFormModel } from "@shared/models/forms/certificate.form";
import { CertificateViewModel } from "@shared/models/view/certificate.view";

@Component({
	selector: "app-certificate-card",
	templateUrl: "./certificate-card.component.html",
	styleUrls: ["./certificate-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class CertificateCardComponent {
	@Input() viewData: CertificateViewModel[] = [];
	@Input() formData: CertificateFormModel[] = [];
	@Input() mode: "view" | "edit" = "view";
	@Input() editIndex: number;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		certificate: CertificateViewModel | CertificateFormModel | null;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onDeleteClicked(index: number, certificate: CertificateViewModel | CertificateFormModel) {
		this.deleteClicked.emit(index);
	}

	onEditClicked(index: number, certificate: CertificateViewModel | CertificateFormModel) {
		this.editClicked.emit({ index, certificate });
	}
}
