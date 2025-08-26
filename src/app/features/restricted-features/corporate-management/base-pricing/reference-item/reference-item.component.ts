import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { NGX_MASK_CUSTOM_PATTERN } from "@shared/constants/ngx-mask-custom-pattern";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";

@Component({
	selector: "app-reference-item",
	templateUrl: "./reference-item.component.html",
	styleUrls: ["./reference-item.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, UpdateAtInfoV2Component, InputTextComponent, IsEmptyPipe]
})
export class ReferenceItemComponent implements OnInit {
	@Input({ required: true }) basePricingForm: FormGroup<CorpCatalogPricingForm>;

	protected maskPattern = NGX_MASK_CUSTOM_PATTERN.ALL_CHARACTERS;

	constructor() {}

	ngOnInit() {}
}
