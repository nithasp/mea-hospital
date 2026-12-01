/* eslint-disable prettier/prettier */
import Quill from "quill";

import { AfterViewInit, Component, EventEmitter, forwardRef, Input, Output } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";

@Component({
	selector: "app-text-editor-cms",
	templateUrl: "./text-editor-cms.component.html",
	styleUrls: ["./text-editor-cms.component.scss"],
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => TextEditorCmsComponent),
			multi: true
		}
	]
})
export class TextEditorCmsComponent implements AfterViewInit, ControlValueAccessor {
	@Input() content: string;
	@Output() contentChange = new EventEmitter<string>();

	private editor: Quill;

	ngAfterViewInit() {
		setTimeout(() => {
			this.initEditor();
		});
	}

	private initEditor() {
		this.editor = new Quill(".quill-editor", {
			modules: {
				toolbar: [
					[{ header: [1, 2, 3, 4, 5, 6, false] }],
					["bold", "italic", "underline", "strike"],
					// ["blockquote", "code-block"],
					// [{ header: 1 }, { header: 2 }],
					[{ list: "ordered" }, { list: "bullet" }],
					// [{ script: "sub" }, { script: "super" }],
					[{ indent: "-1" }, { indent: "+1" }],
					// [{ direction: "rtl" }],
					[{ size: ["small", false, "large", "huge"] }],
					[{ color: [] }, { background: [] }],
					// [{ font: [] }],
					[{ align: [] }],
					["clean"]
				]
			},
			theme: "snow"
		});

		this.editor.on("text-change", () => {
			const html = this.editor.root.innerHTML;
			this.onContentChange(html);
			this.onChange(html);
		});

		this.editor.root.innerHTML = this.content || "";
	}

	onContentChange(content: string) {
		this.content = content;
		this.contentChange.emit(content);
	}

	// ControlValueAccessor methods

	onChange: any = () => {};
	onTouched: any = () => {};

	writeValue(value: any): void {
		this.content = value;
		if (this.editor) {
			this.editor.root.innerHTML = value || "";
		}
	}

	registerOnChange(fn: any): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: any): void {
		this.onTouched = fn;
	}
}
