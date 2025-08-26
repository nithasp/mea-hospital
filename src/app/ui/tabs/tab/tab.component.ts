import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatTabChangeEvent, MatTabGroup, MatTabsModule } from "@angular/material/tabs";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

@Component({
	selector: "app-tab",
	standalone: true,
	imports: [CommonModule, MatTabsModule, ButtonComponent, IconComponent, MatDialogModule],
	templateUrl: "./tab.component.html",
	styleUrls: ["./tab.component.scss"]
})
export class TabComponent extends BaseUiComponent implements AfterViewInit, OnChanges {
	@ViewChild("tabGroup") tabGroup!: MatTabGroup;
	@Input() tabs: ITab[] = [];
	@Input() showCloseButton = false;
	@Input() isNoPaddingBody = false;
	@Input() getActiveTab = false;
	@Input() tabIndex = 0;
	@Input() tabHeaderClass: string = "";
	@Input() tabBodyClass: string = "";

	@Output() currentActiveTab = new EventEmitter<string | number>();
	@Output() tabChanged = new EventEmitter<ITab>();
	selectedIndex = 0;

	ngOnChanges(changes: SimpleChanges) {
		if (changes["tabIndex"] && changes["tabIndex"].currentValue >= 0) {
			this.selectedIndex = changes["tabIndex"].currentValue;
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.selectedIndex = this.tabIndex;
		}, 500);
	}

	onTabChange(index: number) {
		this.selectedIndex = index;
		if (this.getActiveTab) this.currentActiveTab.emit(index);
		if (this.selectedIndex !== this.tabIndex) this.tabChanged.emit(this.tabs[index]);
	}
}
