import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormControl } from "@angular/forms";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { PricePipe } from "../../../pipes/format-price.pipe";
import { debounceTime, distinctUntilChanged, of } from "rxjs";

@Component({
	selector: "app-editable-table-cell",
	standalone: true,
	templateUrl: "./editable-table-cell.component.html",
	styleUrls: ["./editable-table-cell.component.scss"],
	imports: [CommonModule, InputTextComponent, ButtonComponent, IconComponent, IsEmptyPipe, PricePipe]
})
export class EditableTableCellComponent extends BaseControlComponent implements OnInit {
	@Input() inputClass: string = "";
	@Input() inputClassField: string = "";
	@Input() valueClass: string = "";
	@Input() inputType: string = "text";
	@Input() minValue: number = 0;
	@Input() maxValue: number;
	@Input() valueType: string;
	@Input() inputPrefixTemplate: TemplateRef<any>;
	@Input() inputSuffixTemplate: TemplateRef<any>;
	@Input() inputToggleIcon: string = "edit";
  @Input() isInitiallyEditable: boolean = true;

	@Output() valueChanged = new EventEmitter<void>();
	@Output() onBlurEvent = new EventEmitter<void>();

	public isEditable: boolean;
	public isValueChanged: boolean;

	constructor() {
		super();
	}

	ngOnInit(): void {
		this.isEditable = this.isInitiallyEditable;
    if(this.isInitiallyEditable!){
    this.toggleEditable()
    }
	}

	public toggleEditable(): void {
    of(this.control)
      .pipe(distinctUntilChanged(), debounceTime(500))
      .subscribe(control => {
        if (!control?.invalid) {
          this.isEditable = !this.isEditable;
          if (this.isValueChanged) {
            this.valueChanged.emit();
            this.handleBlurEvent();
          }
          this.isValueChanged = false;
        }
      }) 
	}

  public changeAndToggle(): void {
    this.inputValueChanged();
    this.toggleEditable();
  }

	public inputValueChanged() {
		this.isValueChanged = true;
		this.valueChanged.emit();
	}

	public handleBlurEvent() {
		if (!this.control.invalid) {
			this.onBlurEvent.emit();
		}
	}
}
