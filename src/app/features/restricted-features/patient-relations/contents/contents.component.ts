/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
/* eslint-disable prettier/prettier */

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-contents",
	templateUrl: "./contents.component.html",
	styleUrls: ["./contents.component.scss"]
})
export class ContentsComponent extends BaseComponent implements OnInit, AfterViewInit {
	ngOnInit(): void {
		// throw new Error("Method not implemented.");
	}

	ngAfterViewInit(): void {
		//throw new Error("Method not implemented.");
	}
}
