import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule, TooltipPosition } from "@angular/material/tooltip";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonSize, ButtonType, ButtonVariant } from "@ui/button/button.type";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@Component({
	selector: "app-button",
	standalone: true,
	imports: [
		CommonModule,
		MatButtonModule,
		MatMenuModule,
		LoaderComponent,
		MatTooltipModule,
		TextBadgeComponent,
		IsEmptyPipe
	],
	templateUrl: "./button.component.html",
	styleUrls: ["./button.component.scss"]
})
export class ButtonComponent extends BaseUiComponent implements OnInit, OnChanges {
	@Output() clicked = new EventEmitter<MouseEvent>();
	@Input() variant: ButtonVariant = "flat";
	@Input() type: ButtonType = "button";
	@Input() size: ButtonSize = "lg";
	@Input() isBlock = false;
	@Input() isRounded = false;
	@Input() status: Status = "none";
	@Input() customClass: string = "";

	@Input() tooltip: string;
	@Input() tooltipPosition: TooltipPosition = "below";
	@Input() classTooltip: string;
	@Input() strokedInverse: boolean = false;
	@Input() isNotification: boolean = false;

	ngOnInit(): void {
		this.formatClasses();
	}

  ngOnChanges(changes: SimpleChanges): void {
    if(changes["classRoot"] || changes["status"]) {
      this.formatClasses();
    }
  }

  private formatClasses() {
    this.classes.push(`${this.classRoot} size-${this.size}`);

		if (this.status !== "none") this.classes.push(`status status-${this.status}`);
		if (this.isBlock) this.classes.push(`w-full`);
		if (this.isLoading) this.classes.push(`processing`);
  }

	onClick(event: MouseEvent) {
		if (!this.isDisabled) {
			this.clicked.emit(event);
		}
	}
}
