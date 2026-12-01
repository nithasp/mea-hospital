import { TemplateRef } from "@angular/core";
import { Component, Input, OnInit } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { FormGroup } from "@angular/forms";
import { CorpCatalogAlertConditionForm } from "@shared/models/forms/corp-catalog-alert-condition.form";

@Component({
	selector: "app-individual-alert",
	templateUrl: "./individual-alert.component.html",
	styleUrls: ["./individual-alert.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class IndividualAlertComponent extends BaseComponent {
	@Input({ required: true }) radioData: IRadio[] = [];
	@Input({ required: true }) title: string;
	@Input({ required: true }) tip: string;
	@Input() group: FormGroup<CorpCatalogAlertConditionForm>;
	@Input() footerTemplate: TemplateRef<any> | undefined;

	constructor() {
		super();
	}
}
