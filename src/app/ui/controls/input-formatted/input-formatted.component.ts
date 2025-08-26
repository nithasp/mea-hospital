import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { InputAgeComponent } from "@ui/controls/input-formatted/input-age/input-age.component";
import { IInputAgeConfig } from "@ui/controls/input-formatted/input-age/input-age.interfaces";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { InputFormattedType } from "./input-formatted.type";

@Component({
	selector: "app-input-formatted",
	standalone: true,
	imports: [CommonModule, MatInputModule, InputAgeComponent, ReactiveFormsModule, TranslocoModule],
	templateUrl: "./input-formatted.component.html",
	styleUrls: ["./input-formatted.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class InputFormattedComponent extends BaseControlComponent {
	@Input() type: InputFormattedType;
	@Input() config: IInputAgeConfig;

	@Output() dobChanged = new EventEmitter<string | null>();

	dobHandler(date: string | null) {
		this.dobChanged.emit(date);
	}
}
