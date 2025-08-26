/* eslint-disable prettier/prettier */
import { Component, Input } from "@angular/core";

interface BoxData {
	title: string;
	count: number;
	icon: string;
	bgColor: string;
}

@Component({
	selector: "app-status-box",
	templateUrl: "./status-box.component.html",
	styleUrls: ["./status-box.component.scss"]
})
export class StatusBoxComponent {
	@Input() boxData: BoxData[];
}
