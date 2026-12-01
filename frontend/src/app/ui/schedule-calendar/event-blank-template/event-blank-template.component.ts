import { Component, Input } from "@angular/core";

@Component({
	selector: "app-event-blank-template",
	templateUrl: "./event-blank-template.component.html",
	styleUrls: ["./event-blank-template.component.scss"]
})
export class EventBlankTemplateComponent {
	@Input() title = "Select the department, station, or doctor to show available slots";
	@Input() description = "The doctor or station’s schedule will be displayed here.";
}
