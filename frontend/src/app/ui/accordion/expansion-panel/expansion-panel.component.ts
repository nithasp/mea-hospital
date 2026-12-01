import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { ThemePalette } from "@angular/material/core";
import { ButtonSize, ButtonVariant } from "@ui/button/button.type";
import { MatExpansionPanel } from "@angular/material/expansion";

@Component({
	selector: "app-expansion-panel",
	templateUrl: "./expansion-panel.component.html",
	styleUrls: ["./expansion-panel.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExpansionPanelComponent {
	@ViewChild("expansionPanel") expansionPanel: MatExpansionPanel;

	@Input() isToggleVisible: boolean = true;
	@Input() isPanelShow: boolean = true;
	@Input() toggleLabel: string = "";
	@Input() styleClass: string = "";
	@Input() isHeaderLarge: boolean = false;
	@Input() isAction: boolean = false;
	@Input() isTimeline: boolean = false;
	@Input() expanded = true;
	@Input() toggleButtonClass: string = "";
	@Input() toggleButtonClassRoot: string = "";
	@Input() toggleButtonColor: ThemePalette = "primary";
	@Input() toggleButtonVariant: ButtonVariant = "icon";
	@Input() toggleButtonSize: ButtonSize = "md";
	@Input() toggleButtonIcon: string = "drop-down";
	@Input() showToggleButtonBeforeTittle: boolean = false;
	@Input() tittleLabelClass: string = "";
	@Input() borderColor: string = "";
	@Input() classRoot: string = "";
	@Input() headerClass: string = "";
	@Input() panelTitleClass: string = "";
	@Input() togglePosition: "start" | "end" | "title" | "beforeName" = "end";
	@Input() matPanelTitleClass: string = "";
	@Input() matActionClass: string = "";
	@Output() opened: EventEmitter<boolean> = new EventEmitter<boolean>();

	afterExpand() {
		this.opened.emit(true);
	}

	afterCollapse() {
		this.opened.emit(false);
	}

	close() {
		this.expansionPanel?.close();
	}
}
