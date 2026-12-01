import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { FormGroup } from "@angular/forms";
import { CatalogMasterForm } from "@shared/models/forms/corp-catalog-master.form";

@Component({
	selector: "app-basic-info-form",
	standalone: true,
	imports: [CommonModule, TranslocoModule, CardComponent, BlockInfoComponent, InputTextareaComponent],
	templateUrl: "./basic-info-form.component.html",
	styleUrls: ["./basic-info-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class BasicInfoFormComponent {
	@Input() catalogMasterFormControl: FormGroup<CatalogMasterForm>;

	public descMaxChar = TEXT_AREA_MAX_CHARS;
}
