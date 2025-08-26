import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { TimerComponent } from "@shared/components/wrapper/timer/timer.component";

@Component({
	selector: "app-timer-demo",
	standalone: true,
	imports: [CommonModule, TimerComponent],
	templateUrl: "./timer-demo.component.html",
	styleUrls: ["./timer-demo.component.scss"]
})
export class TimerDemoComponent {}
