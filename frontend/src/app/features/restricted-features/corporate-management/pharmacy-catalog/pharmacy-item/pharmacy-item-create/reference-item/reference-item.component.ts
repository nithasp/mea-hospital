import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";

@Component({
	selector: "app-reference-item",
	templateUrl: "./reference-item.component.html",
	styleUrls: ["./reference-item.component.scss"]
})
export class ReferenceItemComponent {
	@Input() referenceItemFormControl: FormGroup<CorpPharmacyItemForm>;
}
