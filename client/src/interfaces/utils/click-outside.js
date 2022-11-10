export default function vcoConfig(className, toggle) {
  return {
    handler: function (event) {
      console.log(
        "Clicked outside (Using config), middleware returned true :)"
      );
      toggle.value = false;
    },
    middleware: function (event) {
      console.log(event.target.className);
      return event.target.className !== className;
    },
    events: ["dblclick", "click"],
    // Note: The default value is true, but in case you want to activate / deactivate
    //       this directive dynamically use this attribute.
    isActive: true,
    // Note: The default value is true. See "Detecting Iframe Clicks" section
    //       to understand why this behaviour is behind a flag.
    detectIFrame: true,
    // Note: The default value is false. Sets the capture option for EventTarget addEventListener method.
    //       Could be useful if some event's handler calls stopPropagation method preventing event bubbling.
    capture: false,
  };
}
