// head {
var __nodeId__ = "std_ui_dropdown__main";
var __nodeNs__ = "std_ui_dropdown";
// }

(function (__nodeNs__, __nodeId__) {
    $.widget(__nodeNs__ + "." + __nodeId__, $.ewma.node, {
        options: {},

        ww: null,
        wh: null,

        $window: null,

        __create: function () {
            var w = this;
            var o = w.options;
            var $w = w.element;

            w.$window = $(window);

            w.ww = w.$window.width();
            w.wh = w.$window.height();

            $(window).rebind("resize." + __nodeId__ + ".common", function () {
                w.ww = w.$window.width();
                w.wh = w.$window.height();
            });
        },

        bind: function (data) {
            var w = this;
            var o = w.options;
            var $w = w.element;

            $(data.selector).each(function () {
                var $target = $(this);

                if (data.closestSelector) {
                    $target = $target.closest(data.closestSelector);
                }

                if (!$target.data().length) {
                    $target.rebind(data.event + "." + __nodeId__, function (e) {
                        if (ewma.cancelFollow) {
                            ewma.cancelFollow = false;

                            return false;
                        }

                        e.preventDefault();
                        e.stopPropagation();

                        var $dropdown = w._get$dropdown(data);

                        ewma.delay(function () {
                            w._handleEvent($target, $dropdown, e);
                            // w._render($target, $dropdown, e);
                        });
                    });

                    var leaveTimeout;

                    if (data.event === "mouseenter") {
                        $target.rebind("mouseleave." + __nodeId__, function (e) {
                            leaveTimeout = setTimeout(function () {
                                w._get$dropdown(data).hide();
                                $(".std_ui_dropdown__main__overlay").hide();
                            }, 100);
                        });

                        w._get$dropdown(data).rebind("mouseenter." + __nodeId__, function () {
                            clearTimeout(leaveTimeout);
                        });

                        w._get$dropdown(data).rebind("mouseleave." + __nodeId__, function () {
                            leaveTimeout = setTimeout(function () {
                                w._get$dropdown(data).hide();
                                $(".std_ui_dropdown__main__overlay").hide();
                            }, 100);
                        });
                    }

                    $target.data(data);

                    $(window).rebind("resize." + __nodeId__ + "." + data.instance, function () {
                        var $dropdown = w._get$dropdown(data, true);

                        if ($dropdown) {
                            w._render($target, $dropdown);
                        }
                    });

                    if (data.closeOnOutsideClick) {
                        $(window).rebind("click." + __nodeId__ + "." + data.instance, function (e) {
                            if (!o.closeLock) {
                                var $dropdown = w._get$dropdown(data, true);

                                if ($dropdown) {
                                    $dropdown.hide();
                                    $(".std_ui_dropdown__main__overlay").hide();

                                    e.stopPropagation();
                                }
                            }
                        });

                        $(window).rebind("mouseup." + __nodeId__ + "." + data.instance, function (e) {
                            setTimeout(function () {
                                o.closeLock = false;
                            });
                        });
                    }

                    if (data.autoOpen) {
                        $target.trigger(data.event + "." + __nodeId__);
                    }
                }
            });
        },

        $dropdowns: {},

        _get$dropdown: function (data, existsOnly) {
            var w = this;
            var o = w.options;
            var $w = w.element;

            if (existsOnly) {
                if (isset(this.$dropdowns[data.instance])) {
                    return this.$dropdowns[data.instance];
                }
            } else {
                if (!isset(this.$dropdowns[data.instance])) {
                    var $dropdown = $(".std_ui_dropdown__main__dropdown[instance='" + data.instance + "']");

                    if (data.overlay) {
                        var $overlay = $(".std_ui_dropdown__main__overlay");

                        if (!$overlay.length) {
                            $overlay = $("<div/>")
                                .css({
                                    position: 'fixed',
                                    left:     0,
                                    top:      0,
                                    width:    '100vw',
                                    height:   '100vh',
                                    zIndex:   data.zIndex || 20000,
                                    display:  'none'
                                })
                                .addClass(__nodeId__ + "__overlay")
                                .appendTo($("body"));

                            if (typeof data.overlay === 'string' || data.overlay instanceof String) {
                                $overlay.addClass(data.overlay);
                            }
                        }
                    }

                    if (!$dropdown.length) {
                        $dropdown = $("<div/>")
                            .css({
                                position: 'absolute',
                                left:     0,
                                top:      '100%',
                                zIndex:   data.zIndex ? data.zIndex + 1 : 20001,
                                display:  'none'
                            })
                            .addClass(__nodeId__ + "__dropdown")
                            .attr("instance", data.instance)
                            .rebind("click." + __nodeId__ + "." + data.instance, function (e) {
                                e.stopPropagation();
                            })
                            .rebind("mousedown." + __nodeId__ + "." + data.instance, function (e) {
                                o.closeLock = true;
                            });

                        $(data.appendTo).append($dropdown);
                    }

                    this.$dropdowns[data.instance] = $dropdown;
                }

                return this.$dropdowns[data.instance];
            }
        },

        _handleEvent: function ($target, $dropdown, e) {
            var w = this;

            var data = $target.data();

            if (!data.loadOnce || !data.loaded) {
                p('load ' + data.instance);

                w.r('load', {
                    selector:        data.selector,
                    closestSelector: data.closestSelector,
                    instance:        data.instance,
                    xdata:           data.xData
                }, false, function (response) {
                    ewma.processResponse(response);

                    $target.data("loaded", true);

                    ewma.delay(function () {
                        w._closeOthers(data);

                        w._render($target, $dropdown, e);

                        ewma.delay(function () {
                            $dropdown.show();

                            if (data.overlay) {
                                $(".std_ui_dropdown__main__overlay").show();
                            }
                        });
                    });

                    /*ewma.delay(function () {
                        $dropdown.css({
                            left: -99999,
                            top:  -99999,
                        }).show();

                        ewma.delay(function () {
                            w._render($target, $dropdown, e);

                            ewma.delay(function () {
                                $dropdown.show();

                                if (data.overlay) {
                                    $(".std_ui_dropdown__main__overlay").show();
                                }
                            });
                        });
                    });*/
                });
            } else {
                var visible = $dropdown.is(":visible");

                w._closeOthers(data);

                $dropdown.toggle(!visible);
            }
        },

        _closeOthers: function (data) {
            if (data.closeOthers) {
                $("." + __nodeId__ + "__dropdown").each(function () {
                    p('close ' + $(this).attr("instance"));

                    var $dropdown = $(this);

                    if (data.closeByOthers) {
                        $dropdown.hide();
                    }
                });
            }
        },

        _render: function ($target, $dropdown, e) {
            setTimeout(function () {
                var w = this;

                var data = $target.data();

                var targetLeft = $target.offset().left;
                var targetTop = $target.offset().top;
                var targetWidth = $target.outerWidth();
                var targetHeight = $target.outerHeight();

                var dropdownWidth = $dropdown.width();
                var dropdownHeight = $dropdown.height();

                var left;
                var top;

                var maxLeft = w.ww - dropdownWidth;
                var maxTop = w.wh - dropdownHeight;

                if (data.side === 't') {
                    left = targetLeft;

                    if (data.align === 'r') {
                        left = targetLeft - dropdownWidth + targetWidth;
                    }

                    top = targetTop - dropdownHeight;
                }

                if (data.side === 'b') {
                    left = targetLeft;

                    if (data.align === 'r') {
                        left = targetLeft - dropdownWidth + targetWidth;
                    }

                    top = targetTop + targetHeight;
                }

                if (data.side === 'r') {
                    left = targetLeft + targetWidth;
                    top = targetTop;

                    if (data.align === 'b') {
                        top = targetTop - dropdownHeight + targetHeight;
                    }
                }

                if (data.side === 'l') {
                    left = targetLeft - dropdownWidth;
                    top = targetTop;

                    if (data.align === 'b') {
                        top = targetTop - dropdownHeight + targetHeight;
                    }
                }

                if (!data.side && e) {
                    left = e.clientX;
                    top = e.clientY;
                }

                left = constrains(left, 0, maxLeft);
                top = constrains(top, 0, maxTop);

                /*if (left < targetLeft - dropdownWidth) {
                    left = targetLeft - dropdownWidth;
                }

                if (top < targetTop - targetHeight) {
                    top = targetTop - dropdownHeight;
                }
    */
                $dropdown.css({
                    left: left,
                    top:  top
                });
            });
        },

        /*open: function () {
            var $dropdown = w._get$dropdown(data);

            ewma.delay(function () {
                w._handleEvent($target, $dropdown, e);
                w._render($target, $dropdown, e);
            });

            // $("." + __nodeId__ + "__dropdown[instance='" + instance + "']").hide();
        },*/

        show: function (instance) { // ?
            $("." + __nodeId__ + "__dropdown[instance='" + instance + "']").show();
            $(".std_ui_dropdown__main__overlay").show();
        },

        hide: function (instance) {
            $("." + __nodeId__ + "__dropdown[instance='" + instance + "']").hide();
            $(".std_ui_dropdown__main__overlay").hide();
        }
    });
})(__nodeNs__, __nodeId__);
