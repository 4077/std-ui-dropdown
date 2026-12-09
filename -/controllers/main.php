<?php namespace std\ui\dropdown\controllers;

class Main extends \Controller
{
    public function __create()
    {
        aa($this->data, [
            'show_on'                => 'left',          // left/right/hover
            //            'side'         => 'b',             // l/t/r/b
            'close_others'           => true,
            'close_by_others'        => true,
            'close_on_outside_click' => true,
            'overlay'                => false,
            'toggle'                 => false,
            'append_to'              => 'body'
        ]);

        if ($path = $this->data('path')) {
            $this->data['path'] = $this->_callerP($path);
        }

//        $this->packModels();
////        $this->dmap('|');
//        $this->unpackModels();
    }

    public function addDispatcher()
    {
        if (!$this->app->html->containerAdded($this->_nodeId())) {
            $this->widget(':', [
                '.r' => [
                    'load' => $this->_p('>xhr:load')
                ]
            ]);

            $this->app->html->addContainer($this->_nodeId(), $this->v());
        }
    }

    public function bind()
    {
        $this->addDispatcher();

        $bindData = [
            'instance' => $this->_instance(),
            'event'    => $this->getEventName(),
            'xData'    => xj64_([
                                    'path' => $this->data('path'),
                                    'data' => pack_models($this->data('data'))
                                ]),
            'loadOnce' => false
        ];

        remap($bindData, $this->data, [
            'selector',
            'closestSelector',
            'closeOthers            close_others',
            'closeByOthers          close_by_others',
            'closeOnOutsideClick    close_on_outside_click',
            'overlay',
            'loadOnce               load_once',
            'side',
            'align',
            'autoOpen               auto_open',
            'zIndex                 z_index',
            'appendTo               append_to',
        ]);

        $this->widget(':', 'bind', $bindData);

//        if ($bindData['autoOpen'] ?? false) {
//            if ($path = $this->data('path')) {
//                $call = $this->_call([$path, unpack_models($this->data('data'))]);
//
//                $this->jquery(".std_ui_dropdown__main__dropdown[instance='" . $this->_instance() . "']")->html($call->perform());
//            }
//        }
    }

//    public function open()
//    {
//        $this->bind();
//
//        $this->widget(':', 'open');
//    }

    public function hide()
    {
        $this->widget(':', 'hide', $this->_instance());
    }

    private function getEventName()
    {
        if ($this->data['show_on'] == 'left') {
            return 'click';
        }

        if ($this->data['show_on'] == 'right') {
            return 'contextmenu';
        }

        if ($this->data['show_on'] == 'hover') {
            return 'mouseenter';
        }
    }
}
