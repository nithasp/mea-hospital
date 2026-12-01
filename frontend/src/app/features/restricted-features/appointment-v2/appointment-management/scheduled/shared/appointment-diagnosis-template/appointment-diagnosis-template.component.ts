import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { DiagnosisViewModel } from "@shared/models/view/examination-note.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";

@Component({
	selector: "app-appointment-diagnosis-template",
	standalone: true,
	imports: [
		CommonModule,
		MatMenuModule,
		MatTooltipModule,
		ButtonComponent,
		IsEmptyPipe
	],
	templateUrl: "./appointment-diagnosis-template.component.html",
	styleUrl: "./appointment-diagnosis-template.component.scss"
})
export class AppointmentDiagnosisTemplateComponent {
	@Input() diagnosis_list: DiagnosisViewModel[];
}
